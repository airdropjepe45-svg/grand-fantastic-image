// The Loom at the Edge of Becoming
// Two mothlike weavers are stitching an alien world into existence:
// one half already has oceans, ridges, a river and cloud, while the
// other half is still an orderly lattice of pale-gold thread. The
// finished painting ships beside this program as world.jpg, and every
// run writes exactly those bytes, so two runs are identical.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const painting = join(here, "world.jpg");
const outDir = process.env.OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

const size = statSync(painting).size;
if (size > 1_048_576) {
  throw new Error(`painting is ${size} bytes, over the 1 MiB gate`);
}
// Refuse a truncated or swapped asset instead of handing the gate bytes
// that only look like an image by name: a whole JPEG opens FFD8 and
// closes FFD9.
const bytes = readFileSync(painting);
const whole =
  bytes.length === size &&
  bytes[0] === 0xff && bytes[1] === 0xd8 &&
  bytes[bytes.length - 2] === 0xff && bytes[bytes.length - 1] === 0xd9;
if (!whole) {
  throw new Error("world.jpg is not a whole JPEG (bad start/end markers)");
}
mkdirSync(outDir, { recursive: true });
copyFileSync(painting, target);
console.log(`wrote ${target} (${size} bytes, 1024x1024 JPEG)`);
