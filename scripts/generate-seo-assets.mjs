import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const publicDir = new URL("../public/", import.meta.url);
const sourceLogo = new URL("../src/assets/logo variants/Logo V2 pry colour.png", import.meta.url);
await mkdir(publicDir, { recursive: true });
await copyFile(sourceLogo, new URL("innovators-foundry-logo.png", publicDir));

async function envSiteUrl() {
  let fromFile;
  for (const filename of [".env", ".env.local", ".env.production", ".env.production.local"]) {
    try {
      const contents = await readFile(new URL(`../${filename}`, import.meta.url), "utf8");
      const match = contents.match(/^\s*VITE_SITE_URL\s*=\s*(.*)\s*$/m);
      if (match) fromFile = match[1].trim().replace(/^("|')(.*)\1$/, "$2");
    } catch {
      // Missing optional environment files are expected.
    }
  }
  return process.env.VITE_SITE_URL || fromFile || "https://i-foundry-g4iu.vercel.app";
}
const siteUrl = (await envSiteUrl()).replace(/\/$/, "");
const lastmod = new Date().toISOString().slice(0, 10);
await writeFile(
  new URL("robots.txt", publicDir),
  `User-agent: *\nAllow: /\nDisallow: /join\nDisallow: /sign-in\nDisallow: /become-a-mentor-registration\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
  "utf8",
);
const sitemapPaths = ["/", "/programme", "/brochure", "/become-a-mentor"];
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapPaths.map((path) => `  <url><loc>${siteUrl}${path === "/" ? "/" : path}</loc><lastmod>${lastmod}</lastmod></url>`),
  "</urlset>",
].join("\n");
await writeFile(new URL("sitemap.xml", publicDir), `${sitemap}\n`, "utf8");

const mark = await sharp(fileURLToPath(sourceLogo))
  .extract({ left: 900, top: 450, width: 1050, height: 2700 })
  .resize(180, 180, { fit: "contain", background: { r: 10, g: 23, b: 40, alpha: 0 } })
  .png()
  .toBuffer();
await sharp(mark).resize(32, 32).png().toFile(fileURLToPath(new URL("favicon-32x32.png", publicDir)));
await sharp(mark).resize(180, 180).png().toFile(fileURLToPath(new URL("apple-touch-icon.png", publicDir)));

// Store the same stable mark in an SVG wrapper for browsers that prefer SVG favicons.
const svgMark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><image width="180" height="180" href="data:image/png;base64,${mark.toString("base64")}"/></svg>`;
await writeFile(new URL("favicon.svg", publicDir), svgMark, "utf8");

// A single-image ICO containing the generated 32px PNG.
const png32 = await sharp(mark).resize(32, 32).png().toBuffer();
const icoHeader = Buffer.alloc(22);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(1, 4);
icoHeader.writeUInt8(32, 6);
icoHeader.writeUInt8(32, 7);
icoHeader.writeUInt8(0, 8);
icoHeader.writeUInt8(0, 9);
icoHeader.writeUInt16LE(1, 10);
icoHeader.writeUInt16LE(32, 12);
icoHeader.writeUInt32LE(png32.length, 14);
icoHeader.writeUInt32LE(22, 18);
await writeFile(new URL("favicon.ico", publicDir), Buffer.concat([icoHeader, png32]));

const logo = await sharp(fileURLToPath(sourceLogo)).resize({ width: 720, height: 360, fit: "inside" }).png().toBuffer();
const composed = await sharp({ create: { width: 1200, height: 630, channels: 4, background: "#0a1728" } })
  .composite([
    { input: logo, left: Math.round((1200 - (await sharp(logo).metadata()).width) / 2), top: 104 },
    {
      input: Buffer.from('<svg width="1200" height="88"><text x="600" y="58" text-anchor="middle" fill="#f2efe8" font-family="Arial,sans-serif" font-size="40" font-weight="600">Build what comes next.</text></svg>'),
      left: 0,
      top: 450,
    },
  ])
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toBuffer();
if (composed.length >= 300_000) throw new Error(`OG image is too large: ${composed.length} bytes`);
await writeFile(new URL("og-image.png", publicDir), composed);
console.log(`OG image: 1200x630, ${composed.length} bytes`);
