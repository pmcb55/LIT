/**
 * Copyright (c) 2027 Pat McBennett
 * SPDX-License-Identifier: MIT
 */

import {
  ALL_vocab_lit_core_prefix_map,
  LIT_VOCAB_instance,
} from './lib/Generated/SourceCodeArtifacts/TypeScript-JSON/index.js';

import { countBundledVocabs } from './index.js';

describe('LIT core vocabs', () => {
  test('should count vocabs', () => {
    expect(countBundledVocabs()).toBeGreaterThan(0);
  });

  test('should check our prefix map includes the LIT vocab', () => {
    expect(
      ALL_vocab_lit_core_prefix_map.get(LIT_VOCAB_instance._namespaceIri)
    ).toBe('lit');
  });
});
