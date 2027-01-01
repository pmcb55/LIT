import { mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const timestamp = new Date().toISOString();

const content = `// Auto-generated at build time — do not edit manually.
export const BUILD_TIMESTAMP = "${timestamp}";
`;

const outPath = join(
  __dirname,
  '../apps/node/lit-demo-node-server/src/buildTimestamp.ts',
);
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, content);
console.log(`Build timestamp: ${timestamp}`);
