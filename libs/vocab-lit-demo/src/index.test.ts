/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import {
  ALL_vocab_lit_demo_prefix_map,
  LIT_DEMO_VOCAB_instance,
} from './lib/Generated/SourceCodeArtifacts/TypeScript-JSON';

import { countBundledVocabs } from './index';

describe('LIT application vocab', () => {
  test('should count vocabs', () => {
    expect(countBundledVocabs()).toBeGreaterThan(0);
  });
  test('should check our prefix map includes the LIT Demo vocab', () => {
    expect(
      ALL_vocab_lit_demo_prefix_map.get(LIT_DEMO_VOCAB_instance._namespaceIri)
    ).toBe('lit_demo');
  });
});
