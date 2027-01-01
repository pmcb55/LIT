/**
 * Copyright (c) 2027 Pat McBennett
 * SPDX-License-Identifier: MIT
 */
import { mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

/**
 * This simple code (executable as if a script) writes a trivial JavaScript
 * source file exporting a constant string with the build timestamp (i.e.,
 * 'now'!).
 */

const __dirname = dirname(fileURLToPath(import.meta.url));
const timestamp = new Date().toISOString();

const content = `//
// Auto-generated at build time — do not edit manually.
//
export const BUILD_TIMESTAMP = "${timestamp}";
`;

//
// Currently we hard-code the output path...
//
const outPath = join(
  __dirname,
  '../apps/node/lit-demo-node-server/src/buildTimestamp.ts',
);

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, content);

console.log(`Build timestamp (i.e., 'now'): [${timestamp}].`);
console.log(`Written to source file: [${outPath}].`);
