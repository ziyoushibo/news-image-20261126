// news-image-20261126: copy the front-page image into the output directory.
// The entry image is entry.png (a 1024x1024 JPEG); this script writes it to
// $MAKEFUN_OUTPUT_DIR/entry.png (default /output) byte-for-byte.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);
const MAX_ENTRY_BYTES = 1024 * 1024;

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function main() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const source = path.join(here, 'entry.png');
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const target = path.join(outDir, 'entry.png');

  let data;
  try {
    data = fs.readFileSync(source);
  } catch {
    fail(`entry.png not found next to main.ts (${source})`);
  }

  if (data.length < 3 || !data.subarray(0, 3).equals(JPEG_MAGIC)) {
    fail('entry.png is not a valid JPEG (missing FF D8 FF magic bytes)');
  }

  if (data.length > MAX_ENTRY_BYTES) {
    fail(`entry.png is ${data.length} bytes, over the 1 MiB entry cap`);
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(target, data);
  console.log(`wrote ${target} (${data.length} bytes)`);
}

main();
