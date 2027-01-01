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
  BETACORE_VOCAB } from "./GeneratedVocab/BETACORE.js";
  export {
  BETACORE_VOCAB,
  BETACORE_VOCAB_instance } from "./GeneratedVocab/BETACORE.js";
  import {
  BETAGLOSSARY_VOCAB } from "./GeneratedVocab/BETAGLOSSARY.js";
  export {
  BETAGLOSSARY_VOCAB,
  BETAGLOSSARY_VOCAB_instance } from "./GeneratedVocab/BETAGLOSSARY.js";
  import {
  LIT_DEMO_VOCAB } from "./GeneratedVocab/LIT_DEMO.js";
  export {
  LIT_DEMO_VOCAB,
  LIT_DEMO_VOCAB_instance } from "./GeneratedVocab/LIT_DEMO.js";
  import {
  SH_VOCAB } from "./GeneratedVocab/SH.js";
  export {
  SH_VOCAB,
  SH_VOCAB_instance } from "./GeneratedVocab/SH.js";

export const ALL_vocab_lit_demo
= [
BETACORE_VOCAB,
  BETAGLOSSARY_VOCAB,
  LIT_DEMO_VOCAB,
  SH_VOCAB
];

// Look for LIT Host Component-related terms when building prefix map from 
// these vocabs.
export const ALL_vocab_lit_demo_prefix_map = new _LitPrefixMap();

_registerVocabPrefixes(
  ALL_vocab_lit_demo_prefix_map,
  ALL_vocab_lit_demo);