import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  X,
  Smartphone,
  Download,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Terminal,
  Maximize2,
  CornerUpLeft,
  Image as ImageIcon,
  CloudCog,
  ExternalLink,
  RefreshCw,
  Link2,
  QrCode,
  AlertCircle,
  Unlink,
} from 'lucide-react';
import {
  XIAOMI_17_SPEC,
  ANDROID_MANIFEST_XML,
  BUILD_GRADLE_KTS,
  CAPACITOR_CONFIG_JSON,
  APK_BUILD_SHELL_COMMANDS,
} from '../data/androidSdkConfig';
import { DUAL_TOPICS, DEEP_CASES } from '../data/financeData';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { hapticSound } from '../utils/audio';
import {
  APK_RELEASE_FILENAME,
  parseGitHubRepoInput,
  buildGitHubApkLinks,
  loadBoundGitHubRepo,
  saveBoundGitHubRepo,
  clearBoundGitHubRepo,
  probeLatestGitHubRelease,
  formatApkFileSize,
  formatReleaseTime,
  GitHubReleaseProbeResult,
} from '../utils/githubApk';
import { QrCodePanel } from './QrCodePanel';

interface XiaomiApkHubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const XiaomiApkHubModal: React.FC<XiaomiApkHubModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'release' | 'native' | 'sdk'>('release');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  // GitHub direct APK link binding state
  const [boundRepo, setBoundRepo] = useState<string>(() => loadBoundGitHubRepo());
  const [repoInput, setRepoInput] = useState<string>(() => loadBoundGitHubRepo());
  const [inputError, setInputError] = useState<string | null>(null);
  const [isProbing, setIsProbing] = useState<boolean>(false);
  const [probeResult, setProbeResult] = useState<GitHubReleaseProbeResult | null>(null);
  const [qrMode, setQrMode] = useState<'apk' | 'pwa'>(() =>
    loadBoundGitHubRepo() ? 'apk' : 'pwa'
  );

  const liveWebUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return window.location.origin;
  }, []);

  const repoLinks = useMemo(
    () => (boundRepo ? buildGitHubApkLinks(boundRepo) : null),
    [boundRepo]
  );

  const activeApkDownloadUrl = useMemo(() => {
    if (probeResult?.status === 'ready' && probeResult.downloadUrl) {
      return probeResult.downloadUrl;
    }
    return repoLinks?.directApkUrl ?? '';
  }, [probeResult, repoLinks]);

  const activeQrUrl = useMemo(() => {
    if (qrMode === 'apk' && activeApkDownloadUrl) {
      return activeApkDownloadUrl;
    }
    return liveWebUrl;
  }, [qrMode, activeApkDownloadUrl, liveWebUrl]);

  const runReleaseProbe = useCallback(async (slug: string) => {
    setIsProbing(true);
    const result = await probeLatestGitHubRelease(slug);
    setProbeResult(result);
    setIsProbing(false);
  }, []);

  // Automatically probe bound repo once when opening the modal
  useEffect(() => {
    if (isOpen && boundRepo && !probeResult && !isProbing) {
      runReleaseProbe(boundRepo);
    }
  }, [isOpen, boundRepo, probeResult, isProbing, runReleaseProbe]);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    if (!text) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
      hapticSound.playDetentClick('tick');
    }
  };

  const handleBindRepo = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseGitHubRepoInput(repoInput);
    if (!parsed.slug) {
      setInputError(parsed.error || '请输入有效的 GitHub 仓库地址。');
      hapticSound.playDetentClick('tick');
      return;
    }
    setInputError(null);
    setBoundRepo(parsed.slug);
    setRepoInput(parsed.slug);
    saveBoundGitHubRepo(parsed.slug);
    setQrMode('apk');
    setProbeResult(null);
    hapticSound.playDetentClick('center');
    runReleaseProbe(parsed.slug);
  };

  const handleUnbindRepo = () => {
    clearBoundGitHubRepo();
    setBoundRepo('');
    setRepoInput('');
    setInputError(null);
    setProbeResult(null);
    setQrMode('pwa');
    hapticSound.playDetentClick('tick');
  };

  const handleTriggerInstall = async () => {
    hapticSound.playPageTurn();
    const success = await install();
    if (success) {
      hapticSound.playDetentClick('center');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-950/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="xiaomi-apk-hub-title"
    >
      <div className="w-full sm:max-w-2xl bg-[#FBF9F5] border border-stone-200 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-stone-900">
        {/* Mobile Grab Handle */}
        <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto sm:hidden mt-2.5 mb-1 shrink-0" />

        {/* Editorial Modal Header */}
        <div className="px-4 sm:px-6 pt-3 sm:pt-5 pb-4 border-b border-stone-200 shrink-0 space-y-3 bg-[#FBF9F5]">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                <span className="font-semibold text-[#9A3412]">
                  Capacitor 6 · Android SDK 35
                </span>
                <span aria-hidden="true">·</span>
                <span>Xiaomi 17 / HyperOS</span>
              </div>
              <h2
                id="xiaomi-apk-hub-title"
                className="font-serif-sc text-lg sm:text-xl font-bold text-stone-900 tracking-tight"
              >
                小米17 原生已签名 APK 直链与适配中心
              </h2>
            </div>

            <button
              onClick={() => {
                onClose();
                hapticSound.playDetentClick('tick');
              }}
              aria-label="关闭窗口"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Editorial Segmented Tabs */}
          <div className="flex items-center gap-1 bg-[#F3EFE6] p-1 rounded-lg border border-stone-200">
            <button
              onClick={() => {
                setActiveTab('release');
                hapticSound.playDetentClick('tick');
              }}
              className={`flex-1 min-h-[44px] py-1.5 px-2.5 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'release'
                  ? 'bg-white text-stone-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <CloudCog className="w-3.5 h-3.5 shrink-0" />
              <span>云端直链与扫码</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('native');
                hapticSound.playDetentClick('tick');
              }}
              className={`flex-1 min-h-[44px] py-1.5 px-2.5 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'native'
                  ? 'bg-white text-stone-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>小米17 体验增强</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('sdk');
                hapticSound.playDetentClick('tick');
              }}
              className={`flex-1 min-h-[44px] py-1.5 px-2.5 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'sdk'
                  ? 'bg-white text-stone-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 shrink-0" />
              <span>工程源码与指令</span>
            </button>
          </div>
        </div>

        {/* Tab 1: GitHub 仓库绑定直链 + 小米17扫码 + 离线PWA */}
        {activeTab === 'release' && (
          <div className="p-4 sm:p-6 overflow-y-auto space-y-5 no-scrollbar flex-1">
            {/* Primary Card: GitHub Repo Binding & Direct APK Download */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                    <span className="font-semibold text-[#9A3412]">GitHub Releases 自动发版</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{DEEP_CASES.length} 宗深度案卷</span>
                  </div>
                  <h3 className="font-serif-sc text-base font-bold text-stone-900">
                    绑定 GitHub 仓库，一键生成永久 APK 下载直链
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    将项目导出至您的 GitHub 公开仓库后，流水线会自动签名并发布固定命名的 Release 安装包，填好仓库名即可直接下载或扫码传至小米 17。
                  </p>
                </div>

                <div className="w-12 h-12 rounded-xl bg-[#FBF9F5] border border-stone-200 p-1 shrink-0 overflow-hidden">
                  <img
                    src="/pwa-192x192.png"
                    alt="市场双棱镜 应用图标"
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-lg object-cover"
                  />
                </div>
              </div>

              {/* Repo Binding Form */}
              <form onSubmit={handleBindRepo} className="space-y-2">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative flex-1">
                    <Link2 className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={repoInput}
                      onChange={(e) => {
                        setRepoInput(e.target.value);
                        if (inputError) setInputError(null);
                      }}
                      placeholder="输入 用户名/仓库名 或粘贴 GitHub 仓库链接"
                      aria-label="GitHub 仓库名称或链接"
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-lg bg-[#FBF9F5] border border-stone-300 text-xs sm:text-sm font-mono text-stone-900 placeholder:font-sans placeholder:text-stone-400 focus:outline-none focus:border-stone-900 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-lg bg-stone-900 hover:bg-stone-800 text-[#FBF9F5] font-semibold text-xs transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>{boundRepo ? '更新仓库直链' : '生成 APK 直链'}</span>
                  </button>
                </div>

                {inputError && (
                  <div className="flex items-center gap-1.5 text-xs text-[#9A3412]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{inputError}</span>
                  </div>
                )}
              </form>

              {/* Bound State: Live Release Metadata + Direct Download CTA */}
              {repoLinks ? (
                <div className="pt-4 border-t border-stone-200/90 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-semibold text-stone-900 truncate">
                        {repoLinks.repoSlug}
                      </span>
                      <span aria-hidden="true" className="text-stone-300">
                        ·
                      </span>
                      <span className="font-mono text-[11px] text-stone-500 truncate">
                        {probeResult?.assetName || APK_RELEASE_FILENAME}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleUnbindRepo}
                      className="min-h-[36px] px-2 text-[11px] text-stone-500 hover:text-[#9A3412] flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Unlink className="w-3 h-3 shrink-0" />
                      <span>解绑仓库</span>
                    </button>
                  </div>

                  {/* Release Probe Diagnostic Line */}
                  <div className="text-xs leading-relaxed">
                    {isProbing ? (
                      <div className="flex items-center gap-2 text-stone-600">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0 text-[#78350F]" />
                        <span>正在连接 GitHub Releases 核验最新已签名安装包...</span>
                      </div>
                    ) : probeResult?.status === 'ready' ? (
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-emerald-800 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>云端签名 APK 已就绪</span>
                          <span aria-hidden="true" className="text-stone-300">·</span>
                          <span className="font-mono tabular-nums text-stone-700">
                            {probeResult.tagName}
                          </span>
                          <span aria-hidden="true" className="text-stone-300">·</span>
                          <span className="font-mono tabular-nums text-stone-700">
                            {formatApkFileSize(probeResult.assetSizeBytes)}
                          </span>
                          <span aria-hidden="true" className="text-stone-300">·</span>
                          <span className="font-mono tabular-nums text-stone-500">
                            {formatReleaseTime(probeResult.publishedAt)}
                          </span>
                        </div>
                      </div>
                    ) : probeResult ? (
                      <div className="flex items-start gap-2 text-[#78350F]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{probeResult.message}</span>
                      </div>
                    ) : null}
                  </div>

                  {/* Direct APK URL Preview */}
                  <div className="px-3 py-2.5 rounded-lg bg-[#FBF9F5] border border-stone-200 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-stone-700 truncate select-all">
                      {activeApkDownloadUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeApkDownloadUrl, 'apk-url')}
                      className="min-h-[36px] px-2.5 rounded-md bg-white hover:bg-[#F3EFE6] border border-stone-300 text-[11px] font-medium text-stone-800 flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                    >
                      {copiedKey === 'apk-url' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'apk-url' ? '已复制' : '复制直链'}</span>
                    </button>
                  </div>

                  {/* Primary & Secondary Action Bar */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <a
                      href={activeApkDownloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => hapticSound.playDetentClick('center')}
                      className="flex-1 min-h-[44px] px-4 rounded-lg bg-[#9A3412] hover:bg-[#7C2D12] text-[#FBF9F5] font-semibold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>立即下载已签名 APK</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        hapticSound.playDetentClick('tick');
                        runReleaseProbe(repoLinks.repoSlug);
                      }}
                      disabled={isProbing}
                      className="min-h-[44px] px-3.5 rounded-lg bg-[#F3EFE6] hover:bg-stone-200/80 border border-stone-300 text-stone-900 font-medium text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isProbing ? 'animate-spin' : ''}`} />
                      <span>检测最新版本</span>
                    </button>
                  </div>

                  {/* Direct Repository Quick Links */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
                    <a
                      href={repoLinks.actionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-stone-700 hover:text-stone-900 font-medium underline underline-offset-4 decoration-stone-300 hover:decoration-stone-900 transition-colors whitespace-nowrap"
                    >
                      <span>前往 Actions 触发构建</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <a
                      href={probeResult?.releasePageUrl || repoLinks.releasesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-stone-700 hover:text-stone-900 font-medium underline underline-offset-4 decoration-stone-300 hover:decoration-stone-900 transition-colors whitespace-nowrap"
                    >
                      <span>查看 GitHub Releases 发布页</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-stone-200/90 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="font-mono text-[11px] font-bold text-[#9A3412]">01. 导出代码</div>
                    <p className="text-stone-600 leading-relaxed">
                      将当前工作区导出至您的 GitHub 公开仓库，工作流将自动生效。
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="font-mono text-[11px] font-bold text-[#9A3412]">02. 自动签名发版</div>
                    <p className="text-stone-600 leading-relaxed">
                      约 3 分钟完成编译并自动发布至 Releases，产出固定文件名 APK。
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="font-mono text-[11px] font-bold text-[#9A3412]">03. 绑定即得直链</div>
                    <p className="text-stone-600 leading-relaxed">
                      在上方输入仓库名，即刻生成永久下载按钮与小米 17 扫码二维码。
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Section B: Xiaomi 17 Local Vector QR Code */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F3EFE6]/70 border border-stone-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-[#78350F] shrink-0" />
                  <span className="font-serif-sc text-sm font-bold text-stone-900">
                    小米 17 手机扫码直达
                  </span>
                </div>

                {/* Segmented QR Target Toggle */}
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-white border border-stone-200 self-start sm:self-auto">
                  <button
                    type="button"
                    disabled={!activeApkDownloadUrl}
                    onClick={() => {
                      setQrMode('apk');
                      hapticSound.playDetentClick('tick');
                    }}
                    className={`min-h-[34px] px-2.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap disabled:opacity-40 ${
                      qrMode === 'apk' && activeApkDownloadUrl
                        ? 'bg-stone-900 text-[#FBF9F5] font-semibold'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    APK 永久直链
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQrMode('pwa');
                      hapticSound.playDetentClick('tick');
                    }}
                    className={`min-h-[34px] px-2.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                      qrMode === 'pwa' || !activeApkDownloadUrl
                        ? 'bg-stone-900 text-[#FBF9F5] font-semibold'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    免打包离线版
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <QrCodePanel
                  value={activeQrUrl}
                  size={136}
                  label={
                    qrMode === 'apk' && activeApkDownloadUrl
                      ? '小米17 扫码下载已签名 APK'
                      : '小米17 扫码打开免打包离线版'
                  }
                />

                <div className="flex-1 min-w-0 space-y-2.5 text-xs text-center sm:text-left">
                  <div className="font-semibold text-stone-900">
                    {qrMode === 'apk' && activeApkDownloadUrl
                      ? '使用小米 17 相机或浏览器扫码直接下载 .apk'
                      : '使用小米 17 扫码立即打开并「添加到桌面」'}
                  </div>
                  <p className="text-stone-600 leading-relaxed">
                    {qrMode === 'apk' && activeApkDownloadUrl
                      ? '扫码后浏览器将直接拉取 GitHub Releases 中最新已签名 APK 安装包。若 HyperOS 提示未知来源应用，选择「允许来自此来源的安装」即可完成。'
                      : '无需等待云端编译：扫码打开后在浏览器菜单选择「添加到桌面」，即可立即在小米 17 离线研读全部 270 宗深度案卷。'}
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(activeQrUrl, 'qr-url')}
                      className="min-h-[40px] px-3.5 rounded-lg bg-white hover:bg-[#FBF9F5] border border-stone-300 text-xs font-medium text-stone-800 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      {copiedKey === 'qr-url' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'qr-url' ? '已复制当前扫码链接' : '复制当前扫码链接'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Instant Browser / WebAPK Install Footer Strip */}
              <div className="pt-3.5 border-t border-stone-200/90 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                    <ShieldCheck className="w-4 h-4 text-[#78350F] shrink-0" />
                    <span>离线阅读与本机 WebAPK 快捷安装</span>
                  </div>
                  <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                    {DUAL_TOPICS.length} 组双轨对照 · {DEEP_CASES.length} 宗深度案卷
                  </span>
                </div>

                {isInstalled ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-800 font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>当前已以独立全屏应用模式运行，支持离线研读。</span>
                  </div>
                ) : isInstallable ? (
                  <button
                    type="button"
                    onClick={handleTriggerInstall}
                    className="w-full min-h-[44px] px-4 rounded-lg bg-stone-900 hover:bg-stone-800 text-[#FBF9F5] font-semibold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>立即安装本机桌面快捷应用 (WebAPK)</span>
                  </button>
                ) : (
                  <p className="text-[11px] text-stone-500 leading-relaxed">
                    全套 {DUAL_TOPICS.length} 组双轨对照与 {DEEP_CASES.length} 宗案卷均已打包至本地静态资产，在小米浏览器点击「添加到桌面」即可获得无地址栏沉浸离线阅读体验。
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: 小米17 移动端原生体验增强清单 */}
        {activeTab === 'native' && (
          <div className="p-4 sm:p-6 overflow-y-auto space-y-4 no-scrollbar flex-1 text-xs">
            <p className="text-stone-600 leading-relaxed">
              本次打包已同步完成三项小米 17 / HyperOS 原生移动端交互与视觉深度适配：
            </p>

            <div className="rounded-2xl bg-white border border-stone-200 divide-y divide-stone-200">
              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-stone-900 flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-[#9A3412] shrink-0" />
                    <span>全面屏状态栏与底部手势条安全区</span>
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 font-medium whitespace-nowrap">
                    已适配
                  </span>
                </div>
                <p className="text-stone-600 leading-relaxed">
                  顶部导览与底部导航栏完整接入 <code className="font-mono text-stone-800">safe-area-inset-top/bottom</code> 与 44px 触控热区；原生启动时通过 <code className="font-mono text-stone-800">@capacitor/status-bar</code> 固定为暖纸白 <code className="font-mono text-stone-800">#FBF9F5</code> 浅底深字图标，避免挖孔遮挡与底栏重叠。
                </p>
              </div>

              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-stone-900 flex items-center gap-2">
                    <CornerUpLeft className="w-4 h-4 text-[#78350F] shrink-0" />
                    <span>安卓原生返回键分级拦截与防误触退出</span>
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 font-medium whitespace-nowrap">
                    已适配
                  </span>
                </div>
                <p className="text-stone-600 leading-relaxed">
                  在小米 HyperOS 侧滑返回时按层级响应：优先关闭已展开的弹窗或典藏抽屉 → 清除搜索词 → 从子页面回到「双轨矩阵」首页 → 首页 2 秒内连按两次返回键并弹出轻提示后安全退出。
                </p>
              </div>

              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-stone-900 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#1E3A8A] shrink-0" />
                    <span>财经刊物风自适应图标与冷启动闪屏页</span>
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 font-medium whitespace-nowrap">
                    已生成
                  </span>
                </div>
                <p className="text-stone-600 leading-relaxed">
                  采用与页面一致的暖纸白 <code className="font-mono text-stone-800">#FBF9F5</code> 与墨黑朱砂双棱镜徽章，自动裁切全套 Android <code className="font-mono text-stone-800">mipmap-*</code> 自适应图标与竖/横屏 <code className="font-mono text-stone-800">drawable-*/splash.png</code>，消除启动瞬间的黑屏闪烁。
                </p>
              </div>
            </div>

            {/* Technical Spec Table */}
            <div className="p-4 rounded-2xl bg-[#F3EFE6]/70 border border-stone-200 space-y-2">
              <div className="font-mono text-[11px] text-stone-500 font-semibold pb-1.5 border-b border-stone-200">
                原生工程规格清单
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
                <div>
                  <span className="text-stone-500">应用包名：</span>
                  <span className="text-stone-900">{XIAOMI_17_SPEC.packageId}</span>
                </div>
                <div>
                  <span className="text-stone-500">目标版本：</span>
                  <span className="text-[#9A3412] font-semibold">
                    SDK {XIAOMI_17_SPEC.targetSdk} (Android 15)
                  </span>
                </div>
                <div>
                  <span className="text-stone-500">最低兼容：</span>
                  <span className="text-stone-900">SDK {XIAOMI_17_SPEC.minSdk} (Android 7.0+)</span>
                </div>
                <div>
                  <span className="text-stone-500">签名策略：</span>
                  <span className="text-stone-900">PKCS12 Release 自动签名发版</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Capacitor 6 & Android SDK 35 工程源码与指令 */}
        {activeTab === 'sdk' && (
          <div className="p-4 sm:p-6 overflow-y-auto space-y-4 no-scrollbar flex-1 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-stone-700">
                  云端发版与本地签名构建指令
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(APK_BUILD_SHELL_COMMANDS, 'cmds')}
                  className="min-h-[36px] px-2.5 rounded-md bg-white hover:bg-[#F3EFE6] text-stone-800 border border-stone-300 flex items-center gap-1 font-mono text-[11px] transition-colors whitespace-nowrap"
                >
                  {copiedKey === 'cmds' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'cmds' ? '已复制' : '复制指令'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-stone-900 text-stone-100 text-[11px] font-mono overflow-x-auto max-h-44 no-scrollbar leading-relaxed">
                {APK_BUILD_SHELL_COMMANDS}
              </pre>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-stone-700">
                  capacitor.config.json
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(CAPACITOR_CONFIG_JSON, 'cap')}
                  className="min-h-[36px] px-2 text-[11px] text-stone-600 hover:text-stone-900 flex items-center gap-1 whitespace-nowrap"
                >
                  {copiedKey === 'cap' ? (
                    <Check className="w-3 h-3 text-emerald-700" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === 'cap' ? '已复制' : '复制配置'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-white border border-stone-200 text-[11px] font-mono text-stone-800 overflow-x-auto max-h-36 no-scrollbar">
                {CAPACITOR_CONFIG_JSON}
              </pre>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-stone-700">
                  android/app/build.gradle (SDK 35 + 签名)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(BUILD_GRADLE_KTS, 'gradle')}
                  className="min-h-[36px] px-2 text-[11px] text-stone-600 hover:text-stone-900 flex items-center gap-1 whitespace-nowrap"
                >
                  {copiedKey === 'gradle' ? (
                    <Check className="w-3 h-3 text-emerald-700" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === 'gradle' ? '已复制' : '复制 Gradle'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-white border border-stone-200 text-[11px] font-mono text-stone-800 overflow-x-auto max-h-36 no-scrollbar">
                {BUILD_GRADLE_KTS}
              </pre>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-stone-700">
                  AndroidManifest.xml (小米挖孔与权限)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(ANDROID_MANIFEST_XML, 'manifest')}
                  className="min-h-[36px] px-2 text-[11px] text-stone-600 hover:text-stone-900 flex items-center gap-1 whitespace-nowrap"
                >
                  {copiedKey === 'manifest' ? (
                    <Check className="w-3 h-3 text-emerald-700" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === 'manifest' ? '已复制' : '复制清单'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-white border border-stone-200 text-[11px] font-mono text-stone-800 overflow-x-auto max-h-36 no-scrollbar">
                {ANDROID_MANIFEST_XML}
              </pre>
            </div>
          </div>
        )}

        {/* Modal Bottom Footer with safe-area bottom */}
        <div className="px-4 sm:px-6 pt-3 pb-[max(env(safe-area-inset-bottom),12px)] bg-[#F3EFE6] border-t border-stone-200 flex items-center justify-between text-xs text-stone-600 shrink-0">
          <span className="font-mono text-[11px] truncate">
            com.marketlens.dualmatrix · API 35
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              hapticSound.playDetentClick('tick');
            }}
            className="min-h-[44px] px-5 rounded-lg bg-stone-900 hover:bg-stone-800 text-[#FBF9F5] font-medium text-xs transition-colors whitespace-nowrap shrink-0"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
};
