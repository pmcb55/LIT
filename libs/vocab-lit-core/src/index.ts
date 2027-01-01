/**
 * Copyright (c) 2027 Pat McBennett
 * SPDX-License-Identifier: MIT
 */

import { ALL_vocab_lit_core } from './lib/Generated/SourceCodeArtifacts/TypeScript-JSON/index.js';

export * from './lib/Generated/SourceCodeArtifacts/TypeScript-JSON/index.js';

export function countBundledVocabs(): number {
  return ALL_vocab_lit_core.length;
}
