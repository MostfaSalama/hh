const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');

async function optimize(src, out, maxSize) {
  const stat = fs.statSync(src);
  if (stat.size <= maxSize) { console.log(`${path.basename(src)}: already ${Math.round(stat.size/1024)}KB — skip`); return; }
  await sharp(src)
    .resize({ width: 1024, height: 1024, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ quality: 85, compressionLevel: 9 })
    .toFile(out);
  const outStat = fs.statSync(out);
  console.log(`${path.basename(src)}: ${Math.round(stat.size/1024)}KB → ${Math.round(outStat.size/1024)}KB`);
}

async function optimizeSplash(src, out) {
  const stat = fs.statSync(src);
  await sharp(src)
    .resize({ width: 1080, height: 1920, fit: 'contain', background: { r: 20, g: 26, b: 51, alpha: 1 } })
    .png({ quality: 80, compressionLevel: 9 })
    .toFile(out);
  const outStat = fs.statSync(out);
  console.log(`splash: ${Math.round(stat.size/1024)}KB → ${Math.round(outStat.size/1024)}KB`);
}

(async () => {
  const iconMax = 800 * 1024;
  // launcher icons
  for (const f of ['icon-new.png', 'icon-morning.png', 'icon-evening.png']) {
    const src = path.join(root, 'resources', f);
    const tmp = path.join(root, 'resources', f + '.tmp');
    if (fs.existsSync(src)) {
      await optimize(src, tmp, iconMax);
      if (fs.existsSync(tmp)) { fs.renameSync(tmp, src); }
    }
  }
  // assets/logo.png
  const logoSrc = path.join(root, 'assets', 'logo.png');
  const logoTmp = path.join(root, 'assets', 'logo.png.tmp');
  if (fs.existsSync(logoSrc)) {
    await optimize(logoSrc, logoTmp, iconMax);
    if (fs.existsSync(logoTmp)) { fs.renameSync(logoTmp, logoSrc); }
  }
  // splash
  const splashSrc = path.join(root, 'resources', 'splash.png');
  const splashTmp = path.join(root, 'resources', 'splash.png.tmp');
  if (fs.existsSync(splashSrc)) {
    await optimizeSplash(splashSrc, splashTmp);
    if (fs.existsSync(splashTmp)) { fs.renameSync(splashTmp, splashSrc); }
  }
  // assets/splash.png
  const splashAst = path.join(root, 'assets', 'splash.png');
  const splashAstTmp = path.join(root, 'assets', 'splash.png.tmp');
  if (fs.existsSync(splashAst)) {
    await optimizeSplash(splashAst, splashAstTmp);
    if (fs.existsSync(splashAstTmp)) { fs.renameSync(splashAstTmp, splashAst); }
  }
  console.log('done');
})();
