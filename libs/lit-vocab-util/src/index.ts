/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

export { type LitVocab } from './lib/LitVocab.js';

export { type LitPrefixAndIri } from './lib/LitPrefixAndIri.js';

export { type LitVocabTerm } from './lib/LitVocabTerm.js';

export {
  LIT_MARKER_NULL_IRI,
  LIT_MARKER_DEFAULT_NAMED_GRAPH,
  LIT_MARKER_HTML_OUTPUT,
  LIT_MARKER_NO_LOCALE,
  LIT_DEFAULT_LOCALE,
  LIT_DEFAULT_OPTIONALITY_IF_NOT_EXPLICIT,
  LIT_DEFAULT_FOCUS_STACK_RESERVED_DATASETS,
  LIT_DEFAULT_FOCUS_STACK_RESERVED_NODES,
  LIT_DEFAULT_SKOLEM_UNIQUENESS_PREFIX_PROCESS,
  LIT_SKOLEM_PREFIX_FOR_PREFIXES,
  LIT_SKOLEM_SUFFIX_FOR_PREFIXES,
  LIT_SKOLEM_NON_RESOLVABLE_BASE_IRI,
  LIT_SKOLEM_WELL_KNOWN_PATH,
  LIT_SKOLEM_WELL_KNOWN_PATH_TEST,
  LIT_SKOLEM_UUID_TEST_VALUE,
  LIT_DEFAULT_TIMESTAMP_FORMAT,
  LIT_TIMESTAMP_FORMAT_USE_LOCALE,
  LIT_CURIE_BLANK_NODE_STRING,
  LIT_CURIE_UNDEFINED_IRI,
  LIT_DEFAULT_COLLECTION_SEQUENCE_NUMBER_START,
} from './lib/LitVocabTerm.js';

export { LitVocabTermJson } from './lib/LitVocabTermJson.js';

export { LitArrayOfNamedOrBlankNodes } from './lib/LitArrayOfNamedOrBlankNodes.js';

export {
  type CollectionDetails,
  type MemberDetails,
  LIT_ROUTE_ROOT_VOCAB,
  DEMO_APP_ROUTES,
  LitPrefixMap,
  RdfTermArray,
  asIriTerm,
  asNamedNode,
  requireQuadGraph,
  requireQuadSubject,
  createUuid,
  extractIriLocalName,
  ensureTrailingSlash,
  isValidIri,
  isLitSkolem,
  makeStringUrlSafe,
  removeIfLeadingUnderscore,
  registerVocabPrefixes,
  scanVocabForPrefixableTerms,
  lookupVocabTermByIri,
  formatUuidIfLitSkolem,
  arrayIncludes,
  pluralize,
  formatNumberWithOrdinal,
  positionOfUuidIfLitSkolem,
  shortenUuid,
  encodeCssIdentifier,
  encodeHtml,
  decodeHtml,
  splitIriByNamespace,
  parseFancyDate,
  ensureNamedNodeOrBlankNode,
  checkIfIriMatchesAnyPrefix,
  convertIriToDisplayString,
  incrementString,
  keyMirror,
  buildRoute,
  buildIncomingRouteUrl,
} from './lib/LitVocabUtil.js';

export { LitReservedSlotStack } from './lib/LitReservedSlotStack.js';

export {
  LitSetTerm,
  LitSetNamedNode,
  LitSetNamedNodeOrBlankNode,
  LitSetNamedGraph,
  LitSetSubject,
  LitSetVocabTerm,
} from './lib/LitSetTerm.js';

export {
  LitMapTerm,
  LitMapNamedNode,
  LitMapNamedNodeOrBlankNode,
  LitMapNamedGraph,
  LitMapSubject,
  LitMapSubjectOrObject,
} from './lib/LitMapTerm.js';

export {
  LIT_VOCAB_DYNAMIC as VOCAB_LIT_DYNAMIC,
  VOCAB_LIT_DYNAMIC_instance,
} from './lib/LIT_VOCAB_DYNAMIC.js';

export {
  LIT_VOCAB_FOR_TESTING,
  LIT_VOCAB_FOR_TESTING_instance,
} from './lib/LIT_VOCAB_FOR_TESTING.js';
