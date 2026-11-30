import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const worker = import.meta.resolve('maplibre-gl/dist/maplibre-gl-worker.mjs');
copyFileSync(
  fileURLToPath(worker),
  new URL('../public/maplibre-worker.mjs', import.meta.url),
);
const license = new URL('../LICENSE.txt', worker);
copyFileSync(
  license,
  new URL('../public/maplibre-worker-LICENSE.txt', import.meta.url),
);
