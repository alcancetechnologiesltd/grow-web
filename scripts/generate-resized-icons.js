const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const srcDir = path.join(__dirname, "..", "public", "images", "icons");
const outDir = srcDir;
const sources = ["alcance-in.png", "alcance-out.png"];
const sizes = [192, 512];

async function run() {
  if (!fs.existsSync(srcDir)) {
    console.error("source dir not found", srcDir);
    process.exit(1);
  }

  for (const src of sources) {
    const srcPath = path.join(srcDir, src);
    if (!fs.existsSync(srcPath)) {
      console.warn("source image missing, skipping", srcPath);
      continue;
    }

    for (const s of sizes) {
      const base = path.parse(src).name; // alcance-in / alcance-out
      const outName = `${base}-${s}x${s}.png`;
      const outPath = path.join(outDir, outName);
      try {
        await sharp(srcPath)
          .resize(s, s, { fit: "cover" })
          .png()
          .toFile(outPath);
        console.log("created", outPath);
      } catch (e) {
        console.error("failed to create", outPath, e);
      }
    }
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
