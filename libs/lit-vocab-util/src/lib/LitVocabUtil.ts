/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import type {
  NamedNode,
  DataFactory,
  BlankNode,
  Quad_Subject,
  Term,
  Quad_Graph,
} from '@rdfjs/types';

import { v4 as uuidv4 } from 'uuid';

import {
  type LitVocabTerm,
  LIT_SKOLEM_SUFFIX_FOR_PREFIXES,
  LIT_SKOLEM_WELL_KNOWN_PATH,
  LIT_SKOLEM_UUID_LENGTH,
  LIT_SKOLEM_WELL_KNOWN_PATH_TEST,
  LIT_CURIE_UNDEFINED_IRI,
  LIT_MARKER_NULL_IRI,
  LIT_CURIE_BLANK_NODE_STRING,
} from './LitVocabTerm.js';

// The root of all our LIT vocabs is fixed.
export const LIT_ROUTE_ROOT_VOCAB = '/public/lit/vocab';

// Simple class for mapping prefixes to IRI's (typically for mapping prefixes
// to Namespace IRIs, but really for mapping any prefix to any IRI).
export class LitPrefixMap extends Map<string, string> {}

/**
 * Simple typing for an OrderedCollection (as defined by gist, but with no
 * direct dependency on gist).
 */
export type CollectionDetails =
  | {
      collectionSubject: Quad_Subject;
      firstMemberSubject: Quad_Subject | undefined;
    }
  | undefined;

/**
 * The detail of a single member of an OrderedCollection (as defined by gist,
 * but with no direct dependency on gist).
 *
 * Note: If the member refers to an Object of type 'gist:Text', then the
 * 'memberValue' will contain the text value of that referenced Object.
 */
export type MemberDetails = {
  memberSubject: Quad_Subject;

  // We can have Collection details but without any member details (e.g., if
  // just describing the Collection itself, and the fact that it does have members).
  memberProvidesOrderFor: Quad_Subject | undefined;
  memberValueText: string | undefined;
};

// Global (oh-oh!) store of string-to-NamedNodes instances we've had to create
// at runtime (using a provided RDF/JS DataFactory instance), created for
// performance reasons but also to provide consistent instances for IRIs
// needed multiple times.
export const GLOBAL_stringToNamedNode: Map<string, NamedNode> = new Map<
  string,
  NamedNode
>();

/**
 * Returns whether the specified RDF Term can be considered a Named Graph.
 *
 * @param term the RDF Term to test
 * @returns true if the specified Term can be used as a Named Graph
 */
function isQuadGraph(term: Term): term is Quad_Graph {
  return (
    term.termType === 'NamedNode' ||
    term.termType === 'BlankNode' ||
    term.termType === 'DefaultGraph' ||
    term.termType === 'Variable'
  );
}

/**
 * Returns whether the specified RDF Term can be considered a Subject.
 *
 * @param term the RDF Term to test
 * @returns true if the specified Term can be used as a Subject
 */
function isQuadSubject(term: Term): term is Quad_Subject {
  return (
    term.termType === 'NamedNode' ||
    term.termType === 'BlankNode' ||
    term.termType === 'Variable' ||
    term.termType === 'Quad' // RDF 1.2 support.
  );
}

/**
 * Returns the specified RDF Term if it can be considered a Subject (throws an
 * Error if not).
 *
 * @param term the RDF Term to test
 * @returns the specified Term if it can be used as a Subject (else throws)
 */
export function requireQuadSubject(term: Term): Quad_Subject {
  if (term && isQuadSubject(term)) {
    return term;
  }

  throw new TypeError(
    `Required Quad_Subject, but got [${term?.termType ?? 'null/undefined'}].`,
  );
}

/**
 * Returns the specified RDF Term if it can be considered a Named Graph (else
 * it throws an Error).
 *
 * @param term the RDF Term to test
 * @returns the specified Term if it can be used as a Named Graph (else throws)
 */
export function requireQuadGraph(term: Term): Quad_Graph {
  if (term && isQuadGraph(term)) {
    return term;
  }

  throw new TypeError(
    `Required Quad_Graph, but got [${term?.termType ?? 'null/undefined'}].`,
  );
}

/**
 * Utility function that ensures the specified Subject is only ever of type
 * Named Node or  Blank Node, and throws if it's anything else. The whole
 * point is to only return those expected types, so in effect it acts like a
 * transformer!
 *
 * We also require some descriptive error text to provide some helpful
 * debugging context for the developer in the case we do get a value of an
 * unsupported type.
 *
 * @param errorContext descriptive string of the context of this call (to help a developer in case we throw an error)
 * @param value the value to ensure is of the supported type
 * @returns the value passed (typed only as the supported types), or throws an Error
 */
export function ensureNamedNodeOrBlankNode(
  errorContext: string,
  value: Quad_Subject,
): NamedNode<string> | BlankNode {
  if (value.termType !== 'NamedNode' && value.termType !== 'BlankNode') {
    throw new Error(
      `${errorContext}: We expected term to be either a Named Node or a Blank Node, but we got a [${value.termType}] with value [${value.value}].`,
    );
  }

  return value;
}

/**
 * Simple extension of an array of Named Nodes and/or Blank Nodes to allow us
 * more easily check if that array contains a value.
 */
export class RdfTermArray extends Array<NamedNode<string> | BlankNode> {
  constructor(...items: (NamedNode<string> | BlankNode)[]) {
    super(...items);
  }

  hasTerm(obj: Quad_Subject): boolean {
    return this.some(
      (item) => item.termType === obj.termType && item.value === obj.value,
    );
  }
}

/**
 * Utility to return the key associated with the specified value in the
 * specified LitPrefixMap.
 *
 * @param map the Map to search
 * @param targetValue the target value to try and find
 * @returns the key associated with the specified target value
 */
export function findKeyByValue(
  map: LitPrefixMap,
  targetValue: string,
): string | undefined {
  for (const [key, value] of map) {
    if (value === targetValue) {
      return key;
    }
  }

  return undefined;
}

/**
 * If the specified IRI appears to be a prefixed IRI (see note below), then
 * lookup the prefix in the specified prefix map, and if found return the
 * fully expanded IRI.
 *
 * Note: Prefixed IRIs (e.g., 'lit_demo:termX') are also fully valid IRIs too,
 * so we need to use heuristics to determine if it might be prefixed or not,
 * such as having only one colon, and the scheme not being expected ones like
 * 'http:' or 'https:'.
 *
 * @param iri the IRI as string to expand
 * @param prefixMap the prefix map to lookup
 * @returns the full IRI
 */
export function lookupIfPrefixedIriString(
  iri: string,
  prefixMap?: LitPrefixMap,
): string {
  let result;
  const iriPieces = iri.split(':');
  if (
    prefixMap &&
    iriPieces.length === 2 &&
    iriPieces[0] !== 'http' &&
    iriPieces[0] !== 'https'
  ) {
    const namespaceIri = findKeyByValue(prefixMap, iriPieces[0]);
    result = namespaceIri ? namespaceIri + iriPieces[1] : iri;
  } else {
    result = iri;
  }

  return result;
}

/**
 * Returns an instance of an RDF/JS IRI Term for the specified IRI, using the
 * specified DataFactory to make a Named Node if the IRI is just a simple
 * string.
 *
 * For performance (and elegance!), rather than create a new instance each
 * time, this method stores each created NamedNode in a simple Map keyed on
 * it's IRI string value.
 *
 * @param dataFactoryImpl the DataFactory instance to use if we need to make a string into a NamedNode
 * @param iri the IRI to make into a NamedNode (if it isn't already)
 * @param prefixMap (optional) the prefix map to lookup in case the value is a string, contains only one colon, and not a known scheme (e.g., HTTP/HTTPS)
 * @returns a NamedNode for the specified IRI
 */
export function asNamedNode(
  dataFactoryImpl: DataFactory,
  iri: NamedNode | string,
  prefixMap?: LitPrefixMap,
): NamedNode {
  // If IRI is a string, then we need to look it up to see if we've already
  // created a corresponding NamedNode, and if not create one and store it
  // for potential further re-use.
  if (typeof iri === 'string') {
    const lookup = GLOBAL_stringToNamedNode.get(iri);
    if (lookup === undefined) {
      const newNamedNode = dataFactoryImpl.namedNode(
        lookupIfPrefixedIriString(iri, prefixMap),
      );
      GLOBAL_stringToNamedNode.set(iri, newNamedNode);
      return newNamedNode;
    }

    return lookup;
  }

  // If we were given a NamedNode, then just return it as-is.
  return iri;
}

/**
 * Returns an instance of an RDF/JS IRI Term for the specified IRI, using the
 * specified DataFactory to make a Named Node if the IRI is just a simple
 * string.
 *
 * For performance (and elegance!), rather than create a new instance each
 * time, this method stores each created NamedNode in a simple Map keyed on
 * it's IRI string value.
 *
 * @param dataFactoryImpl the DataFactory instance to use if we need to make a string into a NamedNode
 * @param iri the IRI to make into a NamedNode (if it isn't already)
 * @param prefixMap (optional) the prefix map to lookup in case the value is a string, contains only one colon, and not a known scheme (e.g., HTTP/HTTPS)
 * @returns a NamedNode for the specified IRI
 */
export function asIriTerm(
  dataFactoryImpl: DataFactory,
  iri: NamedNode | BlankNode | string,
  prefixMap?: LitPrefixMap,
): NamedNode | BlankNode {
  // If IRI is a string, then we need to look it up to see if we've already
  // created a corresponding NamedNode, and if not create one and store it
  // for potential further re-use.
  if (typeof iri === 'string') {
    const lookup = GLOBAL_stringToNamedNode.get(iri);
    if (lookup === undefined) {
      const newNamedNode = dataFactoryImpl.namedNode(
        lookupIfPrefixedIriString(iri, prefixMap),
      );
      GLOBAL_stringToNamedNode.set(iri, newNamedNode);
      return newNamedNode;
    }

    return lookup;
  }

  // If we were given a NamedNode, then just return it as-is.
  return iri;
}

/**
 * Deliberately extremely simplistic pluralizing string function - does NOT
 * handle cases like 'person' becoming 'people', or 'country' becoming
 * 'countries'!
 *
 * @param value the value to pluralize by returning the specified single 's' if needed.
 * @param singularString (optional) value to return if the value is singluar (defaults to '')
 * @param pluralString (optional) value to return if the value is plural (defaults to 's')
 */
export function pluralize(
  value: Array<unknown> | number | undefined,
  singularString?: string,
  pluralString?: string,
): string {
  if (Array.isArray(value)) {
    return value.length === 1 ? (singularString ?? '') : (pluralString ?? 's');
  }

  return value === 1 ? (singularString ?? '') : (pluralString ?? 's');
}

/**
 * Formats the specified number with the appropriate ordinal (i.e., '1st',
 * '2nd', '5th', etc.) for the specified locale (if that locale is
 * supported, otherwise it just returns the number (as a string)).
 *
 * @param num the number to format
 * @param locale the locale to use
 * @returns the specified number formatted with ordinal (if locale supported)
 */
export function formatNumberWithOrdinal(num: number, locale: string): string {
  const pr = new Intl.PluralRules(locale, { type: 'ordinal' });
  const category = pr.select(num); // 'one' | 'two' | 'few' | 'other'
  let suffix = '';

  switch (locale) {
    case 'en': {
      // English mapping.
      const map: Record<string, string> = {
        one: 'st',
        two: 'nd',
        few: 'rd',
        other: 'th',
      };
      suffix = map[category];
      break;
    }
    case 'fr': {
      // French: 1 -> "1er", everything else -> "e".
      suffix = num === 1 ? 'er' : 'e';
      break;
    }
    case 'es': {
      // Spanish (masculine default).
      suffix = '.º';
      break;
    }
    case 'de': {
      // German: just add a period.
      suffix = '.';
      break;
    }
    default:
      suffix = '';
  }

  return `${num}${suffix}`;
}

/**
 * Creates a Universally Unique IDentifier (UUID) (of type 'v4').
 *
 * Note: Replaces all hypens ('-') with underscores ('_') to make them work
 * better (i.e., without needing encoding) when used as part of URLs (e.g.,
 * skolem IRIs).
 *
 * @returns the created UUID
 */

export function createUuid(): string {
  return uuidv4().replace(/-/g, '_');
}

/**
 * Returns the position of the UUID component of a LIT skolem, or -1 if the
 * specified IRI is not a LIT skolem at all.
 *
 * @param iriAsString the IRI to search for a UUID component
 * @returns the position of the UUID component, if the IRI is a LIT skolem
 */
export function positionOfUuidIfLitSkolem(iriAsString: string): number {
  const pos = iriAsString.indexOf(LIT_SKOLEM_WELL_KNOWN_PATH);
  return pos === -1 ? -1 : pos + LIT_SKOLEM_WELL_KNOWN_PATH.length;
}

/**
 * Attempts to return a shortened form of the UUID component a LIT-generated
 * skolem IRI, just to make it more human-readable.
 *
 * @param iriAsString the IRI from which reformat the UUID, if a LIT skolem
 * @returns the formatted UUID
 */
export function formatUuidIfLitSkolem(
  iriAsString: string,
  uuidPos: number,
): string {
  // A UUID (v4) has a fixed length, so we get just the last 4 characters
  // (which is *generally* sufficient to differentiate UUID's).
  const uuidEnd = iriAsString.substring(uuidPos + LIT_SKOLEM_UUID_LENGTH - 4);

  // Use a prefix value that is deliberately invalid Turtle/Trig syntax
  // to denote that we are a special case here - i.e., this isn't the
  // 'real' prefix at all, just a LIT convention shorthand way to display
  // LIT-generated skolems to help make the output more
  // human/developer-friendly...
  return `...${uuidEnd}`;
}

/**
 * Shortens a v4 standard UUID to be more human-readable.
 *
 * For example, the UUID: c203950f_b7a0_425b_8b22_4ca7c9f2c5f8
 * ...would be shortened to: ?c2...c5f8?
 *
 * We include the first two characters of the UUID to help in showing that
 * skolems with UUID will be sorted in ascending order by default, and the
 * final 4 characters to help provide enough uniqueness for general debugging.
 *
 * @param uuid the full 36 character long UUID (of type 'v4')
 * @returns the LIT-convention shortened form of the UUID
 */
export function shortenUuid(uuid: string): string {
  return `?${uuid.substring(0, 2)}...${uuid.substring(uuid.length - 4)}?`;
}

/**
 * Converts the specified IRI to a string (generally for display to humans).
 *
 * IRI's are simple, but in RDF generally they can be displayed in various
 * forms (and the LIT adds more display conventions of it's own!):
 *  - Fully expanded, and delimited with '<' and '>' - <https://pmcb.me/vocab/lit/LitDataset> (from various W3C syntaxes)
 *  - CURIE'd, based on a prefix, and not delimited - lit:LitDataset.
 *  - Transformed to simply 'a' - if it's the RDF Predicate of 'rdf:type' (from the W3C Turtle syntax).
 *  - Transformed to 'default graph' - if it's an RDF Named Graph.
 *  - Have it's local name shortened - if it's a LIT skolem - myApp:?ab...1234?.
 *  - Prefixed with a Blank Node marker - if it's a Blank Node.
 *  - A marker IRI to denote 'null' - a LIT convention to support displaying 'null' params to the RDF/JS '.match()' method, for instance.
 *  - A marker IRI to denote 'undefined' - a LIT convention... THAT MAY NOT BE NEEDED...?
 *
 * Note: Be careful - a very important consideration here is that the
 * resulting display string is NOT intended to always be valid syntax in any
 * of the standard W3C RDF serialization formats.
 *
 * Instead we employ LIT conventions that emphasize human readability - i.e.,
 * for 'display' to humans, not machines!
 *
 * But yes, we do borrow some notions from those serialization formats - i.e.,
 * CURIE'd IRIs are not delimited, but fully expanded IRIs are.
 *
 * Note: If the IRI is a LIT Vocab Term, then we're guaranteed to get a prefix
 * for CURIE'ing, but we first check if the term's vocab is included in the
 * specified prefix map. If it's not, then we don't CURIE the IRI (as we
 * assume the dataset doesn't have the 'attempt to CURIE' preference).
 * We may re-visit this choice (e.g., also check if the prefix map is
 * empty...).
 *
 * Note: The transformation override is optional - if nothing is provided, or
 * we're given a 'true' value then we transform, but if explicitly given
 * 'false', then we don't.
 *
 * @param iri the IRI to try and CURIE
 * @param prefixMap map of namespace IRIs to prefixes (if empty, then we assume no intent to CURIE)
 * @param prefixesUsed (optional) record of the prefixes we actually used
 * @param shortenSkolems (optional) whether to perform IRI transformations (e.g., CURIE'ing or shortening skolems)
 * @returns the string form of the specified IRI
 */
export function convertIriToDisplayString(
  iri:
    | NamedNode
    | BlankNode
    | Quad_Graph
    | Quad_Subject
    | LitVocabTerm
    | null
    | undefined,
  prefixMap: LitPrefixMap,
  prefixesUsed?: LitPrefixMap,
  shortenSkolems = true,
  attemptToCurie = true,
): string {
  if (iri === undefined) {
    return `<${LIT_CURIE_UNDEFINED_IRI}>`;
  }

  if (iri === null) {
    return `<${LIT_MARKER_NULL_IRI}>`;
  }

  if (typeof iri === 'object' && iri.termType === 'BlankNode') {
    return `<${LIT_CURIE_BLANK_NODE_STRING}${iri.value}>`;
  }

  // If just a NamedNode, then try with just it's IRI as a string.

  // Break the IRI into it's namespace and local name parts.
  const { namespaceIri, localName } = splitIriByNamespace(iri.value);

  // Check if this IRI is a LIT skolem, in which case we'll shorten it's
  // UUID-based local name (UNLESS we have an explicit transformation override
  // telling us not to transform).
  const localNameToUse =
    shortenSkolems === true &&
    namespaceIri.indexOf(LIT_SKOLEM_WELL_KNOWN_PATH) !== -1
      ? shortenUuid(localName)
      : localName;

  // See if this IRI's namespace is in our prefix map.
  const prefix = prefixMap.get(namespaceIri);

  // If no match (or we received an explicit override to NOT transform) then
  // just return the delimited IRI (but with potentially shortened local
  // name!).
  if (!prefix || attemptToCurie === false) {
    return `<${namespaceIri}${localNameToUse}>`;
  }

  // Record that this prefix was used (if we were given a Map to record it).
  if (prefixesUsed) {
    prefixesUsed.set(namespaceIri, prefix);
  }

  return `${prefix}:${localNameToUse}`;
}

/**
 * Converts the specified string into an URL-safe form (first converts
 * hyphens to underscores).
 *
 * @param value the string to make URL-safe
 * @returns an URL-safe version of the specified string
 */
export function makeStringUrlSafe(value: string): string {
  return encodeURIComponent(value.replace(/[-\s+]/g, '_'));
}

/**
 * Encodes the specified string as valid HTML.
 *
 * @param value the value to encode
 * @returns the specified value encoded for HTML
 */
export function encodeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/[\r\n]/g, '<br>');
}

export function decodeHtml(value: string): string {
  return String(value)
    .replace(/<br>/g, '\n')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/**
 * A generic interface for objects that implement an 'equals()' method.
 */
interface Equatable<T> {
  equals(other: T): boolean;
}

/**
 * Convenience function for scanning an (optional) array of objects that
 * implement an 'equals()' method (such as RDF/JS type) to see if it contains
 * the specified value.
 *
 * @param array (optional) the array to scan through
 * @param value the value to check for
 * @returns true if array contains value, else false
 */
export function arrayIncludes<T extends Equatable<T>>(
  array: T[] | undefined,
  value: T,
): boolean {
  if (!array) {
    return false;
  }

  return array.some((element) => element.equals(value));
}

/**
 * Extract the local name from the specified IRI (can be a primitive string or
 * a NamedNode).
 *
 * @param stringOrNamedNode the IRI to extract from.
 * @returns {string}
 */
export function extractIriLocalName(
  stringOrNamedNode: string | NamedNode,
): string {
  const iriAsString =
    typeof stringOrNamedNode === 'string' || stringOrNamedNode instanceof String
      ? stringOrNamedNode
      : stringOrNamedNode.value;

  const hashPos = iriAsString.lastIndexOf('#');
  if (hashPos > -1) {
    return iriAsString.substring(hashPos + 1);
  }

  const lastSlashPos = iriAsString.lastIndexOf('/');
  if (
    lastSlashPos === -1 ||
    (iriAsString.toLowerCase().startsWith('http') &&
      lastSlashPos < (iriAsString.toLowerCase().startsWith('https') ? 8 : 7))
  ) {
    const lastColonPos = iriAsString.lastIndexOf(':');
    if (lastColonPos === -1 || !iriAsString.toLowerCase().startsWith('did')) {
      throw Error(
        `Expected hash fragment ('#') or slash ('/') (other than just 'https://'), or a DID ('did:') when attempting to extract the local name from IRI [${iriAsString}], but couldn't find any.`,
      );
    }
    return iriAsString.substring(lastColonPos + 1);
  } else {
    return iriAsString.substring(lastSlashPos + 1);
  }
}

/**
 * Appends a trailing slash to the specified IRI if it doesn't already have
 * one.
 *
 * @param iriAsString the IRI to use
 * @returns the specified IRI with a trailing slash
 */

export function ensureTrailingSlash(iriAsString: string) {
  return iriAsString.concat(iriAsString.endsWith('/') ? '' : '/');
}

/**
 * Removes a single leading underscore, if there is one.
 *
 * Useful when appending together parts of a string together, and we know a
 * preceding part ends with an underscore (and we wish to avoid the ugliness
 * of double underscores!).
 *
 * @param value the string to remove a leading underscore (if any)
 * @returns the specified string without it's leading underscore
 */

export function removeIfLeadingUnderscore(value: string) {
  return value.substring(value.startsWith('_') ? 1 : 0);
}

/**
 * Checks if the specified string is a valid IRI (we use the JavaScript 'URL'
 * class for this, which might not be strictly applicable for IRIs, but until
 * something explicitly breaks, this'll do!).
 *
 * @param iri the IRI to check
 * @returns true if valid IRI, else false
 */
export function isValidIri(iri: string): boolean {
  try {
    new URL(iri);
    return true;
    // The exception doesn't explain why a value might be invalid
    // (unfortunately!), so there's no point in trying to return it, so just
    // ignore the ESLint error instead.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (ignoreAsWeDontCare) {
    return false;
  }
}

/**
 * Checks if the specified string appears to be a valid LIT skolem IRI, based
 * on the 'well-known' skolem naming convention, and specifically the LIT
 * naming convention.
 *
 * @param iriAsString the IRI to check
 * @returns true if a LIT skolem IRI, else false
 */
export function isLitSkolem(iriAsString: string): boolean {
  if (isValidIri(iriAsString)) {
    const localName = extractIriLocalName(iriAsString);
    const path = iriAsString.substring(
      0,
      iriAsString.length - localName.length,
    );
    if (
      path.endsWith(LIT_SKOLEM_WELL_KNOWN_PATH) ||
      path.endsWith(LIT_SKOLEM_WELL_KNOWN_PATH_TEST)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Scans the specified vocab looking for vocab terms with types matching the
 * specified types to use their IRI or Constant String values as the basis for
 * an IRI prefix.
 *
 * The fundamental use-case is to allow us use prefixes to CURIE generated
 * skolem IRIs (e.g., LIT Host Component IRIs, or Entrypoint Constant
 * Strings).
 *
 * @param vocab the vocab to scan
 * @param prefixMap the register of prefixes to update if we find any prefix-able terms
 * @param termTypesAsIri the terms to use as a prefix base, using their IRI
 * @param termTypesAsConstantString the terms to use as a prefix base, using their Constant String value
 */
export function scanVocabForPrefixableTerms(
  vocab: object,
  prefixMap: LitPrefixMap,
  termTypesAsIri: string[],
  termTypesAsConstantString: string[],
): void {
  // A term can't be of both types, so using '.find()' on the merged array is
  // safe, as the first one found must be the only one.
  const typesToMatch = [...termTypesAsIri, ...termTypesAsConstantString];

  // Scan our vocab for instances of terms matching the specified types, and
  // add a skolem prefix for each one found (as having a prefix can IRIs much
  // more human-readable).
  Object.values(vocab).forEach((vocabTerm) => {
    if (typeof vocabTerm !== 'string' && '_termMetadata' in vocabTerm) {
      const termTypes: string[] = vocabTerm['_termMetadata']['rdf:type'];
      if (termTypes) {
        const matchType = termTypes.find((type: string) =>
          typesToMatch.find((match) => type === match),
        );
        if (matchType) {
          // console.log(`NEW: [${vocabTerm['iriAsString']}]`);
          // We got a match, so scan the 'as IRI' types - if found, use the
          // term's IRI value, else use it's Constant String value. For
          // example:
          //  - for Host Components - we use their IRI.
          //  - for Entrypoints     - we use their 'Constant String' value.
          const skolemBase = termTypesAsIri.find((type) => type === matchType)
            ? `${vocabTerm['iriAsString']}/${LIT_SKOLEM_WELL_KNOWN_PATH}`
            : `${vocabTerm['_termMetadata']['skos:definition'][''][0]}/${LIT_SKOLEM_WELL_KNOWN_PATH}`;
          // Check if our vocab term has specifically provided a skolem base
          // prefix to use. If not, use the local name of the term's IRI.
          let termBasePrefix;
          if (vocabTerm['_termMetadata']['lit:iriGenerationPrefix']) {
            termBasePrefix = removeIfLeadingUnderscore(
              vocabTerm['_termMetadata']['lit:iriGenerationPrefix'][''][0],
            );
          } else {
            // Use this term's local name (removing any leading underscore, as
            // our LIT naming convention for Named Individuals (which we'd expect host
            // components to be) is to prefix with '_<Name of Class>_', which
            // could result in a double underscore, which looks very ugly!)
            termBasePrefix = removeIfLeadingUnderscore(
              extractIriLocalName(vocabTerm['iriAsString']),
            );
          }
          // Map is <NamespaceIRI, Prefix>, as we key on the namespace, and
          // not the prefix.
          const vocabPreferredPrefix = Object(vocab)['PREFERRED_PREFIX'];
          const fullPrefix = `${vocabPreferredPrefix}_${termBasePrefix}${LIT_SKOLEM_SUFFIX_FOR_PREFIXES}`;
          prefixMap.set(skolemBase, fullPrefix);
          // console.log(
          //   `ADDING NEW PREFIX MAPPING: [${newPrefix}: <${hostComponentSkolemBase}]`
          // );
        }
      }
    }
  });
}

/**
 * Builds up a prefix map (keyed on Namespace IRI, mapping to prefix string)
 * from the specified vocabs (each of which is expected to provide both a
 * prefix string and a Namespace IRI).
 *
 * Also scans each vocab for terms of types matching the specified
 * 'prefix-able' types. Examples would be terms of type 'LIT Host Component'
 * (from which we use the term's IRI as the namespace for a prefix), and
 * 'LIT Host Component Entrypoints' (from which we use the term's Constant
 * String value).
 *
 * @param vocabs the vocabs from which to build a prefix map
 * @param termTypesAsIri the terms to use as a prefix base, using their IRI
 * @param termTypesAsConstantString the terms to use as a prefix base, using their Constant String value
 * @returns the prefix map
 */
export function registerVocabPrefixes(
  prefixMap: LitPrefixMap,
  vocabs: object[],
  termTypesAsIri: string[] = [
    'https://w3id.org/lit/vocab/lit_core/HostComponent',
  ],
  termTypesAsConstantString: string[] = [
    'https://w3id.org/lit/vocab/lit_core/HostComponentEntrypoint',
  ],
): void {
  vocabs.forEach((vocab) => {
    if (!prefixMap.has(Object(vocab)['NAMESPACE_IRI'])) {
      prefixMap.set(
        Object(vocab)['NAMESPACE_IRI'],
        Object(vocab)['PREFERRED_PREFIX'],
      );

      // TODO: PMcB55: Not really sure about this (seems a little bit costly
      // (i.e., polluting the set of potential prefixes) for a potentially very
      // rare use-case (intially, DatasetCoreUtil tests setting an IRI
      // generation base as the LIT_TEST vocab namespace so that we still get
      // lovely short CURIE'd skolems in our test console output)).
      prefixMap.set(
        Object(vocab)['NAMESPACE_IRI'] + LIT_SKOLEM_WELL_KNOWN_PATH,
        Object(vocab)['PREFERRED_PREFIX'] + LIT_SKOLEM_SUFFIX_FOR_PREFIXES,
      );

      scanVocabForPrefixableTerms(
        vocab,
        prefixMap,
        termTypesAsIri,
        termTypesAsConstantString,
      );
    }
  });
}

/**
 * Looks up the specified vocab Term by it's full IRI in the specified vocabs.
 *
 * @param termIri the full Term IRI
 * @param vocabs the vocab instances to lookup
 * @returns the matching LIT Vocab Term instance if found, else throws an Error
 */
export function lookupVocabTermByIri(
  termIri: string,
  ...vocabs: object[]
): LitVocabTerm {
  const localName = extractIriLocalName(termIri);
  const searched: string[] = [];

  for (const vocab of vocabs) {
    const result = Object(vocab)[localName];
    if (result) {
      return result;
    }

    searched.push(Object(vocab).NAMESPACE_IRI);
  }

  throw new Error(
    `Failed to find the vocab term [${termIri}] across [${vocabs.length}] vocab${pluralize(vocabs)} with namespace IRI${pluralize(vocabs)} [${searched.join(', ')}]`,
  );
}

/**
 * Transforms the specified string into a valid CSS selector.
 *
 * Note: This is useful for using IRIs (e.g., terms from vocabularies) as CSS
 * selectors.
 *
 * @param selector the input selector
 * @returns a valid CSS transformation of the specified selector
 */
export function encodeCssIdentifier(selector: string | LitVocabTerm): string {
  return (typeof selector === 'string' ? selector : selector.iriAsString)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-') // Replace invalid characters with `-`.
    .replace(/^-+/, '') // Remove leading dashes.
    .replace(/^[^a-z_]/, '_'); // Ensure it starts with a letter or underscore.
}

/**
 * Splits the specified IRI into it's namespace and it's local name position
 * within the full IRI string.
 *
 * For instance, from IRI: https://ex.com/vocab/myTerm:
 *   - The Namespace IRI would be: https://ex.com/vocab/
 *   - The local name would be: myTerm
 *
 * @param iri the full IRI to split the namespace and local name from
 * @returns the namespace and the local name position
 */
export function splitIriByNamespace(iri: string): {
  namespaceIri: string;
  localName: string;
} {
  const localNamePos = Math.max(iri.lastIndexOf('#'), iri.lastIndexOf('/')) + 1;

  const localName = iri.substring(localNamePos);

  return { namespaceIri: iri.substring(0, localNamePos), localName };
}

export function parseFancyDate(input: string): Date {
  // Remove the weekday (up to the first comma) and the ordinal suffix.
  const cleaned = input
    .replace(/^[A-Za-z]+,\s*/, '') // drop "Wednesday, "
    .replace(/(\d+)(st|nd|rd|th)/, '$1'); // turn "1st" -> "1"

  // Cleaned = "Oct 1, 2025".
  const date = new Date(cleaned);
  if (isNaN(date.getTime())) {
    throw new Error(`Cannot parse invalid date: [${input}].`);
  }

  return date;
}

/**
 * Returns a canonical string key for any RDF term.
 *
 * Each termType gets a distinct prefix so keys from different types can
 * never collide with each other, e.g. a NamedNode whose IRI happens to look
 * like a Literal key.
 *
 * Literal key encodes ALL three components that define literal identity in
 * RDF:
 *   lexical form  +  language tag  OR  datatype IRI
 *
 * Per the RDF spec:
 *   • A language-tagged literal has an implicit datatype of rdf:langString.
 *   • A plain literal with no tag is xsd:string.
 * We encode them explicitly so every literal key is self-contained.
 */
export function termKey(term: Term): string {
  switch (term.termType) {
    case 'NamedNode':
      return `N\x00${term.value}`;

    case 'BlankNode':
      return `B\x00${term.value}`;

    case 'Literal':
      // Language tag takes precedence (rdf:langString literals).
      if (term.language) {
        return `L\x00${term.value}\x00@${term.language}`;
      }

      // Typed literal (includes plain xsd:string).
      return `L\x00${term.value}\x00^${term.datatype.value}`;

    case 'DefaultGraph':
      return `D`;

    default:
      return term.value;
  }
}

/**
 * Checks if the specified IRI can be matched against any of the specified
 * potential prefixes, and any matches found are added to the specified 'used
 * prefixes' collection.
 *
 * @param potentialPrefixes the collection of potential prefixes we might be able to use
 * @param iri the IRI to check against our potential prefixes
 * @param prefixesUsed collection of used prefixes so far (will be updated with new one if we find a match)
 */
export function checkIfIriMatchesAnyPrefix(
  potentialPrefixes: LitPrefixMap,
  iri: string,
  prefixesUsed: LitPrefixMap,
): void {
  const { namespaceIri } = splitIriByNamespace(iri);

  if (!prefixesUsed.has(namespaceIri)) {
    const match = potentialPrefixes.get(namespaceIri);
    if (match) {
      prefixesUsed.set(namespaceIri, match);
    }
  }
}

/**
 * 'Increments' the specified string value (as strings can have slightly
 * better human-readability than numbers).
 *
 * @param value the current value for us to 'increment'
 * @returns the 'incremented' value
 */
export function incrementString(value: string): string {
  const chars = value.split('');

  for (let i = chars.length - 1; i >= 0; i--) {
    if (chars[i] !== 'Z') {
      chars[i] = String.fromCharCode(chars[i].charCodeAt(0) + 1);
      return chars.join('');
    }

    chars[i] = 'A';
  }

  // All characters were 'Z' (e.g. 'ZZ' -> 'AAA')
  return 'A' + chars.join('');
}

/**
 * This function looks complex (generated by Claude!), but all it does it
 * implement a really simple key-value data structure where the keys
 * intentionally mirror the values.
 *
 * Example usage:
 *   import { keyMirror } from './utils/keyMirror';
 *
 *   export const DEMO_APP_ROUTES = keyMirror([
 *     'StateChange',
 *     'ChangeLanguage',
 *     'TogglePreference',
 *   ]);
 *
 * @param keys array of keys (to use as values too!)
 * @returns the key-value data structure
 */
export function keyMirror<T extends string>(
  keys: readonly T[],
): { [K in T]: K } {
  return Object.fromEntries(keys.map((k) => [k, k])) as { [K in T]: K };
}

/**
 * This function just acts as a shared way of generating routes, allowing
 * for extension later if needed (e.g., parameterizing routes, or looking
 * up published vocabs, etc.).
 *
 * Note: We don't expect a leading slash in the path component to allow us
 * easily use the 'keyMirror' datatype (see our utility functions).
 *
 * @param base the base of the route
 * @param pathNoLeadingSlash the path WITHOUT leading slash (appended to the base)
 * @returns the full route
 */
export function buildRoute(base: string, pathNoLeadingSlash: string) {
  return `${base}/${pathNoLeadingSlash}`;
}

// TODO: PMcB55: Yes, I know - these don't really belong here (they belong in
// the LIT Demo project), but defined here for now to ease the evolution from
// having JavaScript embeddeded in string literals to proper TypeScript code
// in a shared library...
export const DEMO_APP_ROUTES = keyMirror([
  'welcome',
  'StateChange',
  'ShowNewEmptyDataset',
  'ShowEmptyDatasetWithParent',
  'ShowEmptyDatasetWithoutParent',
  'ShowDatasetOfCollections',
  'ShowPropagatedDataset',
  'ShowDatasetSingleQuad',
  'ShowAppRootDataset',
  'ShowAnyDatasetFromQuadstore',
  'ChangeLanguage',
  'TogglePreference',
  'DemoHomepage',
  'RunningInDevEnvironment',
  'TutorialStart',
  'UserSurvey',
  'LiveCoding',
  'Links',
  'About',
  'Proxy',
]);

/**
 * Builds a fully complete URL based on the specified HTTP request URL and
 * the specified route path.
 *
 * @param baseUrl the incoming HTTP request
 * @param route the route to append to the incoming request URL
 * @returns the full URL path to use
 */
export function buildIncomingRouteUrl(
  baseUrl: string,
  route: string | undefined,
): string {
  if (!route) {
    throw new Error(
      `Fail fast - no route provided (e.g., RouteMap lookup may have failed) - target URL was [${baseUrl}]`,
    );
  }
  return `${baseUrl}${route}`;
}
