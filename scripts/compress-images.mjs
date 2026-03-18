import sharp from "sharp";
import { readdir, stat, rename, unlink } from "fs/promises";
import { join } from "path";

const GALLERY_DIR = "public/gallery";
const MAX_WIDTH = 1200;
const QUALITY = 75;

async function compress() {
  const files = await readdir(GALLERY_DIR);
  const jpegs = files.filter((f) => /\.jpe?g$/i.test(f));

  let totalBefore = 0;
  let totalAfter = 0;

  for (const file of jpegs) {
    const filePath = join(GALLERY_DIR, file);
    const tmpPath = filePath + ".tmp";
    const before = (await stat(filePath)).size;
    totalBefore += before;

    await sharp(filePath)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toFile(tmpPath);

    await unlink(filePath);
    await rename(tmpPath, filePath);

    const after = (await stat(filePath)).size;
    totalAfter += after;

    const saved = ((1 - after / before) * 100).toFixed(0);
    console.log(`${file}: ${(before / 1024).toFixed(0)}KB → ${(after / 1024).toFixed(0)}KB (${saved}% saved)`);
  }

  console.log(`\nTotal: ${(totalBefore / 1024 / 1024).toFixed(1)}MB → ${(totalAfter / 1024 / 1024).toFixed(1)}MB`);
  console.log(`Saved: ${((totalBefore - totalAfter) / 1024 / 1024).toFixed(1)}MB (${((1 - totalAfter / totalBefore) * 100).toFixed(0)}%)`);
}

compress().catch(console.error);
