/**
 * Copyright (c) 2027 Pat McBennett
 * SPDX-License-Identifier: MIT
 */

import {
  LitPrefixMap as _LitPrefixMap,
  registerVocabPrefixes as _registerVocabPrefixes,
} from '@pmcb55/lit-vocab-util';

import { LIT_DEMO_VOCAB } from './GeneratedVocab/LIT_DEMO.js';
export {
  LIT_DEMO_VOCAB,
  LIT_DEMO_VOCAB_instance,
} from './GeneratedVocab/LIT_DEMO.js';

export const ALL_vocab_lit_demo = [LIT_DEMO_VOCAB];

// Look for LIT Host Component-related terms when building prefix map from
// these vocabs.
export const ALL_vocab_lit_demo_prefix_map = new _LitPrefixMap();

_registerVocabPrefixes(ALL_vocab_lit_demo_prefix_map, ALL_vocab_lit_demo);
