  /**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */


import { 
  LitPrefixMap as _LitPrefixMap, 
  registerVocabPrefixes as _registerVocabPrefixes 
} from '@pmcb55/lit-vocab-util';

  import {
  LIT_VOCAB } from "./GeneratedVocab/LIT.js";
  export {
  LIT_VOCAB,
  LIT_VOCAB_instance } from "./GeneratedVocab/LIT.js";
  import {
  LIT_TEST_VOCAB } from "./GeneratedVocab/LIT_TEST.js";
  export {
  LIT_TEST_VOCAB,
  LIT_TEST_VOCAB_instance } from "./GeneratedVocab/LIT_TEST.js";

export const ALL_vocab_lit_core
= [
LIT_VOCAB,
  LIT_TEST_VOCAB
];

// Look for LIT Host Component-related terms when building prefix map from 
// these vocabs.
export const ALL_vocab_lit_core_prefix_map = new _LitPrefixMap();

_registerVocabPrefixes(
  ALL_vocab_lit_core_prefix_map,
  ALL_vocab_lit_core);