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
  CRED_VOCAB } from "./GeneratedVocab/CRED.js";
  export {
  CRED_VOCAB,
  CRED_VOCAB_instance } from "./GeneratedVocab/CRED.js";
  import {
  DCTERMS_VOCAB } from "./GeneratedVocab/DCTERMS.js";
  export {
  DCTERMS_VOCAB,
  DCTERMS_VOCAB_instance } from "./GeneratedVocab/DCTERMS.js";
  import {
  DPROD_VOCAB } from "./GeneratedVocab/DPROD.js";
  export {
  DPROD_VOCAB,
  DPROD_VOCAB_instance } from "./GeneratedVocab/DPROD.js";
  import {
  DPV_VOCAB } from "./GeneratedVocab/DPV.js";
  export {
  DPV_VOCAB,
  DPV_VOCAB_instance } from "./GeneratedVocab/DPV.js";
  import {
  FOAF_VOCAB } from "./GeneratedVocab/FOAF.js";
  export {
  FOAF_VOCAB,
  FOAF_VOCAB_instance } from "./GeneratedVocab/FOAF.js";
  import {
  GEO_VOCAB } from "./GeneratedVocab/GEO.js";
  export {
  GEO_VOCAB,
  GEO_VOCAB_instance } from "./GeneratedVocab/GEO.js";
  import {
  GIST_VOCAB } from "./GeneratedVocab/GIST.js";
  export {
  GIST_VOCAB,
  GIST_VOCAB_instance } from "./GeneratedVocab/GIST.js";
  import {
  HTTP_VOCAB } from "./GeneratedVocab/HTTP.js";
  export {
  HTTP_VOCAB,
  HTTP_VOCAB_instance } from "./GeneratedVocab/HTTP.js";
  import {
  HTTPH_LIT_VOCAB } from "./GeneratedVocab/HTTPH_LIT.js";
  export {
  HTTPH_LIT_VOCAB,
  HTTPH_LIT_VOCAB_instance } from "./GeneratedVocab/HTTPH_LIT.js";
  import {
  OWL_VOCAB } from "./GeneratedVocab/OWL.js";
  export {
  OWL_VOCAB,
  OWL_VOCAB_instance } from "./GeneratedVocab/OWL.js";
  import {
  RDF_VOCAB } from "./GeneratedVocab/RDF.js";
  export {
  RDF_VOCAB,
  RDF_VOCAB_instance } from "./GeneratedVocab/RDF.js";
  import {
  RDFS_VOCAB } from "./GeneratedVocab/RDFS.js";
  export {
  RDFS_VOCAB,
  RDFS_VOCAB_instance } from "./GeneratedVocab/RDFS.js";
  import {
  RLOG_VOCAB } from "./GeneratedVocab/RLOG.js";
  export {
  RLOG_VOCAB,
  RLOG_VOCAB_instance } from "./GeneratedVocab/RLOG.js";
  import {
  SCHEMA_VOCAB } from "./GeneratedVocab/SCHEMA.js";
  export {
  SCHEMA_VOCAB,
  SCHEMA_VOCAB_instance } from "./GeneratedVocab/SCHEMA.js";
  import {
  SEC_VOCAB } from "./GeneratedVocab/SEC.js";
  export {
  SEC_VOCAB,
  SEC_VOCAB_instance } from "./GeneratedVocab/SEC.js";
  import {
  SH_VOCAB } from "./GeneratedVocab/SH.js";
  export {
  SH_VOCAB,
  SH_VOCAB_instance } from "./GeneratedVocab/SH.js";
  import {
  SKOS_VOCAB } from "./GeneratedVocab/SKOS.js";
  export {
  SKOS_VOCAB,
  SKOS_VOCAB_instance } from "./GeneratedVocab/SKOS.js";
  import {
  SKOSXL_VOCAB } from "./GeneratedVocab/SKOSXL.js";
  export {
  SKOSXL_VOCAB,
  SKOSXL_VOCAB_instance } from "./GeneratedVocab/SKOSXL.js";
  import {
  VANN_VOCAB } from "./GeneratedVocab/VANN.js";
  export {
  VANN_VOCAB,
  VANN_VOCAB_instance } from "./GeneratedVocab/VANN.js";
  import {
  XSD_VOCAB } from "./GeneratedVocab/XSD.js";
  export {
  XSD_VOCAB,
  XSD_VOCAB_instance } from "./GeneratedVocab/XSD.js";

export const ALL_vocab_lit_common
= [
CRED_VOCAB,
  DCTERMS_VOCAB,
  DPROD_VOCAB,
  DPV_VOCAB,
  FOAF_VOCAB,
  GEO_VOCAB,
  GIST_VOCAB,
  HTTP_VOCAB,
  HTTPH_LIT_VOCAB,
  OWL_VOCAB,
  RDF_VOCAB,
  RDFS_VOCAB,
  RLOG_VOCAB,
  SCHEMA_VOCAB,
  SEC_VOCAB,
  SH_VOCAB,
  SKOS_VOCAB,
  SKOSXL_VOCAB,
  VANN_VOCAB,
  XSD_VOCAB
];

// Look for LIT Host Component-related terms when building prefix map from 
// these vocabs.
export const ALL_vocab_lit_common_prefix_map = new _LitPrefixMap();

_registerVocabPrefixes(
  ALL_vocab_lit_common_prefix_map,
  ALL_vocab_lit_common);