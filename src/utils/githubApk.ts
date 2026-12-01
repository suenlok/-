export const APK_RELEASE_FILENAME = 'MarketDualPrism-Xiaomi17-Release-Signed.apk';
export const GITHUB_REPO_STORAGE_KEY = 'marketlens_github_apk_repo';

const REPO_SLUG_REGEX = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]{1,100}$/;

export interface GitHubApkLinks {
  repoSlug: string;
  repoUrl: string;
  directApkUrl: string;
  releasesUrl: string;
  actionsUrl: string;
  apiLatestUrl: string;
}

export interface GitHubReleaseProbeResult {
  status: 'ready' | 'not_found' | 'rate_limited' | 'error';
  tagName?: string;
  releaseName?: string;
  publishedAt?: string;
  assetName?: string;
  assetSizeBytes?: number;
  downloadCount?: number;
  downloadUrl?: string;
  releasePageUrl?: string;
  message: string;
}

/**
 * Normalize and strictly validate user input (e.g. "owner/repo" or "https://github.com/owner/repo").
 */
export function parseGitHubRepoInput(raw: string): { slug: string | null; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { slug: null, error: '请输入 GitHub 仓库名（如 username/market-prism）或完整仓库链接。' };
  }

  let candidate = trimmed
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/^(www\.)?github\.com\//i, '')
    .replace(/^\/+|\/+$/g, '');

  const segments = candidate.split('/').filter(Boolean);
  if (segments.length >= 2) {
    const owner = segments[0];
    const repo = segments[1].replace(/\.git$/i, '');
    candidate = `${owner}/${repo}`;
  }

  if (!REPO_SLUG_REGEX.test(candidate)) {
    return {
      slug: null,
      error: '格式无效：请填写「用户名/仓库名」（仅限字母、数字、短横线、下划线与点）。',
    };
  }

  return { slug: candidate };
}

export function buildGitHubApkLinks(repoSlug: string): GitHubApkLinks {
  const encodedSlug = repoSlug
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');

  return {
    repoSlug,
    repoUrl: `https://github.com/${encodedSlug}`,
    directApkUrl: `https://github.com/${encodedSlug}/releases/latest/download/${APK_RELEASE_FILENAME}`,
    releasesUrl: `https://github.com/${encodedSlug}/releases`,
    actionsUrl: `https://github.com/${encodedSlug}/actions`,
    apiLatestUrl: `https://api.github.com/repos/${encodedSlug}/releases/latest`,
  };
}

export function loadBoundGitHubRepo(): string {
  try {
    const saved = window.localStorage.getItem(GITHUB_REPO_STORAGE_KEY);
    if (!saved) return '';
    const parsed = parseGitHubRepoInput(saved);
    return parsed.slug ?? '';
  } catch {
    return '';
  }
}

export function saveBoundGitHubRepo(slug: string): void {
  try {
    window.localStorage.setItem(GITHUB_REPO_STORAGE_KEY, slug);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function clearBoundGitHubRepo(): void {
  try {
    window.localStorage.removeItem(GITHUB_REPO_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatApkFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '--';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export function formatReleaseTime(iso?: string): string {
  if (!iso) return '--';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--';
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

interface GitHubReleaseAssetPayload {
  name?: string;
  size?: number;
  download_count?: number;
  browser_download_url?: string;
}

interface GitHubReleasePayload {
  tag_name?: string;
  name?: string;
  published_at?: string;
  html_url?: string;
  assets?: GitHubReleaseAssetPayload[];
}

/**
 * Query GitHub public Releases API to verify if a signed APK release is live and fetch exact metadata.
 */
export async function probeLatestGitHubRelease(repoSlug: string): Promise<GitHubReleaseProbeResult> {
  const links = buildGitHubApkLinks(repoSlug);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(links.apiLatestUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal: controller.signal,
    });

    if (res.status === 404) {
      return {
        status: 'not_found',
        message:
          '未检测到公开 Release：请确认仓库为公开状态，并在 GitHub Actions 完成首次构建发版。',
      };
    }

    if (res.status === 403 || res.status === 429) {
      return {
        status: 'rate_limited',
        message: 'GitHub 公开接口暂时限流，但不影响下方永久 APK 直链直接点击下载。',
      };
    }

    if (!res.ok) {
      return {
        status: 'error',
        message: `云端检测返回状态 ${res.status}，您仍可直接使用下方固定 APK 直链或前往 Releases 查看。`,
      };
    }

    const data = (await res.json()) as GitHubReleasePayload;
    const assets = Array.isArray(data.assets) ? data.assets : [];
    const matchedApk =
      assets.find((a) => a.name === APK_RELEASE_FILENAME) ||
      assets.find((a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk'));

    if (!matchedApk || !matchedApk.browser_download_url) {
      return {
        status: 'not_found',
        tagName: data.tag_name,
        releasePageUrl: data.html_url || links.releasesUrl,
        message: '已检测到 Release，但暂未包含 .apk 附件，请等待 GitHub Actions 构建完成。',
      };
    }

    return {
      status: 'ready',
      tagName: data.tag_name || 'latest-apk',
      releaseName: data.name || data.tag_name || '最新签名正式版',
      publishedAt: data.published_at,
      assetName: matchedApk.name || APK_RELEASE_FILENAME,
      assetSizeBytes: matchedApk.size,
      downloadCount: matchedApk.download_count,
      downloadUrl: matchedApk.browser_download_url,
      releasePageUrl: data.html_url || links.releasesUrl,
      message: '已检测到最新已签名 Release APK，可点击直链或用小米 17 扫码直接下载。',
    };
  } catch {
    return {
      status: 'error',
      message: '当前网络无法直连 GitHub API 探测版本，您仍可复制下方永久直链在手机端打开。',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
