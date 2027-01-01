/**
 * Copyright (c) 2027 Pat McBennett
 * SPDX-License-Identifier: MIT
 */

import {
  ALL_vocab_lit_common_prefix_map,
  FOAF_VOCAB_instance,
} from './lib/Generated/SourceCodeArtifacts/TypeScript-JSON/index';

import { countBundledVocabs } from './index';

describe('LIT common vocabs', () => {
  test('should count vocabs', () => {
    expect(countBundledVocabs()).toBeGreaterThan(0);
  });

  test('should check our prefix map includes the famous FOAF vocab', () => {
    expect(
      ALL_vocab_lit_common_prefix_map.get(FOAF_VOCAB_instance._namespaceIri)
    ).toBe('foaf');
  });
});
