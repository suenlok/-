import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ICON_SRC = path.join(ROOT, 'src/assets/images/app_icon_prism_1796109790343.jpg');
const SPLASH_SRC = path.join(ROOT, 'src/assets/images/app_splash_prism_1796109790771.jpg');
const ANDROID_RES = path.join(ROOT, 'android/app/src/main/res');
const PUBLIC_DIR = path.join(ROOT, 'public');

const PAPER_BG = { r: 251, g: 249, b: 245, alpha: 1 };

const LEGACY_ICON_SIZES = [
  { dir: 'mipmap-mdpi', size: 48 },
  { dir: 'mipmap-hdpi', size: 72 },
  { dir: 'mipmap-xhdpi', size: 96 },
  { dir: 'mipmap-xxhdpi', size: 144 },
  { dir: 'mipmap-xxxhdpi', size: 192 },
];

const ADAPTIVE_FG_SIZES = [
  { dir: 'mipmap-mdpi', size: 108 },
  { dir: 'mipmap-hdpi', size: 162 },
  { dir: 'mipmap-xhdpi', size: 216 },
  { dir: 'mipmap-xxhdpi', size: 324 },
  { dir: 'mipmap-xxxhdpi', size: 432 },
];

const PORT_SPLASH_SIZES = [
  { dir: 'drawable-port-mdpi', width: 320, height: 480 },
  { dir: 'drawable-port-hdpi', width: 480, height: 800 },
  { dir: 'drawable-port-xhdpi', width: 720, height: 1280 },
  { dir: 'drawable-port-xxhdpi', width: 960, height: 1600 },
  { dir: 'drawable-port-xxxhdpi', width: 1280, height: 1920 },
];

const LAND_SPLASH_SIZES = [
  { dir: 'drawable-land-mdpi', width: 480, height: 320 },
  { dir: 'drawable-land-hdpi', width: 800, height: 480 },
  { dir: 'drawable-land-xhdpi', width: 1280, height: 720 },
  { dir: 'drawable-land-xxhdpi', width: 1600, height: 960 },
  { dir: 'drawable-land-xxxhdpi', width: 1920, height: 1280 },
];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

async function generateWebIcons() {
  ensureDir(PUBLIC_DIR);

  await sharp(ICON_SRC)
    .resize(192, 192, { fit: 'cover' })
    .png({ quality: 95 })
    .toFile(path.join(PUBLIC_DIR, 'pwa-192x192.png'));

  await sharp(ICON_SRC)
    .resize(512, 512, { fit: 'cover' })
    .png({ quality: 95 })
    .toFile(path.join(PUBLIC_DIR, 'pwa-512x512.png'));

  await sharp(ICON_SRC)
    .resize(512, 512, { fit: 'cover' })
    .png({ quality: 95 })
    .toFile(path.join(PUBLIC_DIR, 'pwa-maskable-512x512.png'));

  await sharp(ICON_SRC)
    .resize(180, 180, { fit: 'cover' })
    .png({ quality: 95 })
    .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));

  console.log('Generated updated PWA & Apple Touch icons in /public.');
}

async function generateAndroidAssets() {
  if (!fs.existsSync(ANDROID_RES)) {
    console.warn('Android res directory not found yet; skipping native icon/splash generation.');
    return;
  }

  // Legacy & round launcher icons
  for (const { dir, size } of LEGACY_ICON_SIZES) {
    const outDir = path.join(ANDROID_RES, dir);
    ensureDir(outDir);

    await sharp(ICON_SRC)
      .resize(size, size, { fit: 'cover' })
      .png({ quality: 95 })
      .toFile(path.join(outDir, 'ic_launcher.png'));

    // Circular mask for ic_launcher_round.png
    const circleSvg = Buffer.from(
      `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#ffffff"/></svg>`
    );
    await sharp(ICON_SRC)
      .resize(size, size, { fit: 'cover' })
      .composite([{ input: circleSvg, blend: 'dest-in' }])
      .png({ quality: 95 })
      .toFile(path.join(outDir, 'ic_launcher_round.png'));
  }

  // Adaptive icon foregrounds (centered within 66% safe zone on #FBF9F5 canvas)
  for (const { dir, size } of ADAPTIVE_FG_SIZES) {
    const outDir = path.join(ANDROID_RES, dir);
    ensureDir(outDir);
    const innerSize = Math.round(size * 0.72);
    const pad = Math.floor((size - innerSize) / 2);

    const innerBuf = await sharp(ICON_SRC)
      .resize(innerSize, innerSize, { fit: 'cover' })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: PAPER_BG,
      },
    })
      .composite([{ input: innerBuf, left: pad, top: pad }])
      .png({ quality: 95 })
      .toFile(path.join(outDir, 'ic_launcher_foreground.png'));
  }

  // Adaptive icon background color XML
  const valuesDir = path.join(ANDROID_RES, 'values');
  ensureDir(valuesDir);
  fs.writeFileSync(
    path.join(valuesDir, 'ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FBF9F5</color>\n</resources>\n`,
    'utf8'
  );

  // Default fallback splash in drawable/
  const drawableDir = path.join(ANDROID_RES, 'drawable');
  ensureDir(drawableDir);
  await sharp(SPLASH_SRC)
    .resize(1080, 1920, { fit: 'cover', position: 'centre' })
    .png({ quality: 92 })
    .toFile(path.join(drawableDir, 'splash.png'));

  // Portrait splash screens
  for (const { dir, width, height } of PORT_SPLASH_SIZES) {
    const outDir = path.join(ANDROID_RES, dir);
    ensureDir(outDir);
    await sharp(SPLASH_SRC)
      .resize(width, height, { fit: 'cover', position: 'centre' })
      .png({ quality: 92 })
      .toFile(path.join(outDir, 'splash.png'));
  }

  // Landscape splash screens (fit emblem centered on warm paper #FBF9F5)
  for (const { dir, width, height } of LAND_SPLASH_SIZES) {
    const outDir = path.join(ANDROID_RES, dir);
    ensureDir(outDir);
    await sharp(SPLASH_SRC)
      .resize(width, height, { fit: 'contain', background: PAPER_BG })
      .png({ quality: 92 })
      .toFile(path.join(outDir, 'splash.png'));
  }

  console.log('Generated all Android mipmap adaptive icons & drawable splash screens.');
}

async function main() {
  await generateWebIcons();
  await generateAndroidAssets();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
