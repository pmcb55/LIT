/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import type { NamedNode, Term } from '@rdfjs/types';

// For these tests, we need some (any!) RDF/JS implementation to provide the
// necessary factory implementations.
import { DataFactory as DataFactoryN3 } from 'n3';

import {
  asIriTerm,
  registerVocabPrefixes,
  ensureTrailingSlash,
  extractIriLocalName,
  formatUuidIfLitSkolem,
  isValidIri,
  makeStringUrlSafe,
  arrayIncludes,
  pluralize,
  positionOfUuidIfLitSkolem,
  removeIfLeadingUnderscore,
  scanVocabForPrefixableTerms,
  shortenUuid,
  isLitSkolem,
  encodeCssIdentifier,
  RdfTermArray,
  encodeHtml,
  decodeHtml,
  splitIriByNamespace,
  formatNumberWithOrdinal,
  parseFancyDate,
  ensureNamedNodeOrBlankNode,
  GLOBAL_stringToNamedNode,
  createUuid,
  termKey,
  checkIfIriMatchesAnyPrefix,
  asNamedNode,
  convertIriToDisplayString,
  incrementString,
  requireQuadGraph,
  requireQuadSubject,
  lookupIfPrefixedIriString,
  findKeyByValue,
  lookupVocabTermByIri,
  LIT_ROUTE_ROOT_VOCAB,
  keyMirror,
  buildRoute,
  DEMO_APP_ROUTES,
  buildIncomingRouteUrl,
  LitPrefixMap,
} from './LitVocabUtil.js';

import {
  LIT_CURIE_BLANK_NODE_STRING,
  LIT_CURIE_UNDEFINED_IRI,
  LIT_MARKER_NULL_IRI,
  LIT_SKOLEM_NON_RESOLVABLE_BASE_IRI,
  LIT_SKOLEM_UUID_TEST_VALUE,
  LIT_SKOLEM_WELL_KNOWN_PATH,
} from './LitVocabTerm.js';

import {
  LIT_VOCAB_FOR_TESTING,
  LIT_VOCAB_FOR_TESTING_instance,
} from './LIT_VOCAB_FOR_TESTING.js';

describe('LIT vocab util test suite', () => {
  test('should reference global cache', () => {
    expect(GLOBAL_stringToNamedNode).toBeDefined();
  });

  describe('Lookup prefixed IRI strings', () => {
    test('should lookup and expand IRI strings if in prefix map', () => {
      const prefixMap = new Map([
        ['test://domain.com/', 'test'],
        ['http_test://domain.com/', 'edge_case'],
      ]);

      expect(findKeyByValue(prefixMap, 'edge_case')).toBe(
        'http_test://domain.com/',
      );
      expect(findKeyByValue(prefixMap, 'not_there')).toBeUndefined();
    });

    test('should lookup and expand IRI strings if in prefix map', () => {
      const prefixMap = new Map([
        ['test://domain.com/', 'test'],
        ['http_test://domain.com/', 'edge_case'],
      ]);

      expect(lookupIfPrefixedIriString('no_scheme_at_all', prefixMap)).toBe(
        'no_scheme_at_all',
      );
      expect(lookupIfPrefixedIriString('test:termA', prefixMap)).toBe(
        'test://domain.com/termA',
      );
      expect(lookupIfPrefixedIriString('http:termA', prefixMap)).toBe(
        'http:termA',
      );
      expect(lookupIfPrefixedIriString('http_test:termA', prefixMap)).toBe(
        'http_test:termA',
      );
      expect(lookupIfPrefixedIriString('edge_case:termA', prefixMap)).toBe(
        'http_test://domain.com/termA',
      );
    });
  });

  describe('Ensure terms can be treated as valie Quad components', () => {
    test('should safely treat a Term as a Quad_Graph', () => {
      expect(requireQuadGraph(DataFactoryN3.defaultGraph())?.termType).toBe(
        'DefaultGraph',
      );
      expect(requireQuadGraph(DataFactoryN3.variable('a'))?.value).toBe('a');

      expect(() =>
        requireQuadGraph(DataFactoryN3.literal('Invalid...')),
      ).toThrow('Required Quad_Graph');
      expect(() => requireQuadGraph(null as unknown as Term)).toThrow(
        'Required Quad_Graph',
      );
    });

    test('should safely treat a Term as a Quad_Subject', () => {
      expect(
        requireQuadSubject(DataFactoryN3.namedNode('test://term'))?.value,
      ).toBe('test://term');
      expect(requireQuadSubject(DataFactoryN3.variable('a'))?.value).toBe('a');

      expect(() => requireQuadSubject(DataFactoryN3.defaultGraph())).toThrow(
        'Required Quad_Subject',
      );
      expect(() => requireQuadSubject(null as unknown as Term)).toThrow(
        'Required Quad_Subject',
      );
    });
  });

  describe('Ensuring term can only be a Named Node or a Blank Node', () => {
    test('should fail if term is not supported type', () => {
      const value = 'This is a string...';
      const context = 'What is the code doing...';

      expect(() =>
        ensureNamedNodeOrBlankNode(
          context,
          DataFactoryN3.literal(value) as unknown as NamedNode,
        ),
      ).toThrow(`but we got a [Literal] with value [${value}]`);
    });

    test('should be fine if term is supported type', () => {
      const bNode = DataFactoryN3.blankNode();
      expect(ensureNamedNodeOrBlankNode('', bNode).equals(bNode)).toBeTruthy();

      const iri = 'test:ensure-correct.com';
      const namedNode = DataFactoryN3.namedNode(iri);
      expect(
        ensureNamedNodeOrBlankNode('', namedNode).equals(namedNode),
      ).toBeTruthy();
    });
  });

  describe('Treating strings as NamedNodes (i.e., an RDF IRIs)', () => {
    test('should manage string IRIs as NamedNode instances', () => {
      const iriAsString = 'https://test.com/SomeIri';

      const iriAsNamedNode = asNamedNode(DataFactoryN3, iriAsString);
      expect(iriAsNamedNode.termType).toEqual('NamedNode');
      expect(iriAsNamedNode.value).toEqual(iriAsString);

      expect(asNamedNode(DataFactoryN3, iriAsNamedNode)).toBe(iriAsNamedNode);

      const namedNode = asNamedNode(DataFactoryN3, iriAsString);
      expect(namedNode.termType).toEqual('NamedNode');

      // Check that using the same string term twice returns the same
      // NamedNode instance.
      const namedNode2 = asNamedNode(DataFactoryN3, iriAsString);
      expect(namedNode2).toBe(namedNode);

      // Passing in a NamedNode returns that exact same instance.
      expect(asNamedNode(DataFactoryN3, namedNode)).toBe(namedNode);
    });

    test('should work with Blank Node too', () => {
      const bnode = DataFactoryN3.blankNode();
      const iri = asIriTerm(DataFactoryN3, bnode);
      expect(iri.termType).toEqual('BlankNode');
      expect(iri.value).toEqual(bnode.value);

      const iriAsString = 'https://test.com/SomeBlankNode';

      const iriAsNamedNode = asIriTerm(DataFactoryN3, iriAsString);
      expect(iriAsNamedNode.termType).toEqual('NamedNode');
      expect(iriAsNamedNode.value).toEqual(iriAsString);

      // Look it up again (should hit cache!).
      const iriAsNamedNode2 = asIriTerm(DataFactoryN3, iriAsString);
      expect(iriAsNamedNode.equals(iriAsNamedNode2)).toBeTruthy();
    });
  });

  describe('Extracting the local name from IRIs', () => {
    test('should test extracting local name from IRI string', () => {
      expect(extractIriLocalName('https://someIri.com/local')).toEqual('local');
      expect(extractIriLocalName('https://someIri.com/')).toEqual('');
      expect(extractIriLocalName('did://someIri.com/GUID')).toEqual('GUID');
      expect(extractIriLocalName('https://someIri.com#local')).toEqual('local');
    });

    test('should extract local name even from DIDs without slash or hash', () => {
      expect(extractIriLocalName('did:example:b34ca6cd37bbf23')).toEqual(
        'b34ca6cd37bbf23',
      );
    });

    test('should test extracting local name from IRI NamedNode', () => {
      expect(
        extractIriLocalName(
          DataFactoryN3.namedNode('https://someIri.com/local'),
        ),
      ).toEqual('local');
    });

    test('should throw extracting local name if no separator', () => {
      expect(() => extractIriLocalName('https://someIri.com')).toThrow(
        'Expected ',
      );
      expect(() => extractIriLocalName('http:/')).toThrow('Expected ');
      expect(() => extractIriLocalName('https:/')).toThrow('Expected ');
    });
  });

  describe('String manipulation', () => {
    test('should remove trailing slash, if there is one', () => {
      expect(ensureTrailingSlash('https://ex.com')).toBe('https://ex.com/');
      expect(ensureTrailingSlash('https://ex.com/')).toBe('https://ex.com/');
      expect(ensureTrailingSlash('https://ex.com/local/')).toBe(
        'https://ex.com/local/',
      );
    });

    test('should remove leading underscore, if there is one', () => {
      expect(removeIfLeadingUnderscore('Hello')).toBe('Hello');
      expect(removeIfLeadingUnderscore('_Hello')).toBe('Hello');
      expect(removeIfLeadingUnderscore('__Hello')).toBe('_Hello');
    });
  });

  describe('Is string an IRI?', () => {
    test('should test if IRI', () => {
      expect(isValidIri('https://someIri')).toBeTruthy();
      expect(isValidIri('http://someIri')).toBeTruthy();
      expect(isValidIri('HTtPs://someIri')).toBeTruthy();
      expect(isValidIri('did://someIri')).toBeTruthy();
      expect(isValidIri('test://someIri')).toBeTruthy();
      expect(isValidIri('test://host.com/test')).toBeTruthy();

      expect(isValidIri('NotSomeIri')).toBeFalsy();
      // @ts-expect-error - we want to test for non-string param types...
      expect(isValidIri({})).toBeFalsy();
    });
  });

  describe('Make string URL Safe', () => {
    test('should test if IRI', () => {
      expect(makeStringUrlSafe('Some test')).toBe('Some_test');
      expect(makeStringUrlSafe('-Replace-hyphens-with-underscores-')).toBe(
        '_Replace_hyphens_with_underscores_',
      );
    });

    test('should test CSS selector transformation', () => {
      expect(encodeCssIdentifier(LIT_VOCAB_FOR_TESTING.termForTests)).toBe(
        'test-deliberately-not-resolvable-com-lit_simple_for_testing_vocab-termfortests',
      );

      expect(
        encodeCssIdentifier(LIT_VOCAB_FOR_TESTING.termForTests.iriAsString),
      ).toBe(
        'test-deliberately-not-resolvable-com-lit_simple_for_testing_vocab-termfortests',
      );
    });
  });

  describe('NamedNode array checking', () => {
    test('should test NamedNode exists in array', () => {
      const namedNode = DataFactoryN3.namedNode('test://vocab.com/termA');

      expect(arrayIncludes(undefined, namedNode)).toBeFalsy();
      expect(arrayIncludes([], namedNode)).toBeFalsy();
      expect(arrayIncludes([namedNode], namedNode)).toBeTruthy();
    });

    test('should test RdfTermArray array', () => {
      const array = new RdfTermArray();

      const namedNode = DataFactoryN3.namedNode('test://vocab.com/termA');
      expect(array.hasTerm(namedNode)).toBeFalsy();

      array.push(namedNode);
      expect(array.hasTerm(namedNode)).toBeTruthy();

      const blankNode = DataFactoryN3.blankNode();
      expect(array.hasTerm(blankNode)).toBeFalsy();

      array.push(blankNode);
      expect(array.hasTerm(blankNode)).toBeTruthy();
    });
  });

  describe('pluralize', () => {
    test("should add 's'", async () => {
      expect(pluralize(undefined)).toEqual('s');

      expect(pluralize([])).toEqual('s');
      expect(pluralize([1, 2])).toEqual('s');
      expect(pluralize([1])).toEqual('');
    });

    test('should use whatever we provide', async () => {
      expect(pluralize(0, 'y', 'ies')).toEqual('ies');
      expect(pluralize(1, 'y', 'ies')).toEqual('y');
      expect(pluralize(2, 'y', 'ies')).toEqual('ies');

      expect(pluralize([1, 2], 'y', 'ies')).toEqual('ies');
      expect(pluralize([1], 'y', 'ies')).toEqual('y');
    });

    test("should not add 's'", async () => {
      expect(pluralize(0)).toEqual('s');
      expect(pluralize(1)).toEqual('');
      expect(pluralize(2)).toEqual('s');
    });
  });

  describe('Formatting ordinals for numbers in multiple locales', () => {
    test('should work for English', async () => {
      expect(formatNumberWithOrdinal(1, 'en')).toEqual('1st');
      expect(formatNumberWithOrdinal(3, 'en')).toEqual('3rd');
      expect(formatNumberWithOrdinal(11, 'en')).toEqual('11th');
    });

    test('should work for non-English locales', async () => {
      expect(formatNumberWithOrdinal(1, 'de')).toEqual('1.');
      expect(formatNumberWithOrdinal(11, 'de')).toEqual('11.');

      expect(formatNumberWithOrdinal(1, 'fr')).toEqual('1er');
      expect(formatNumberWithOrdinal(2, 'fr')).toEqual('2e');
      expect(formatNumberWithOrdinal(12, 'fr')).toEqual('12e');

      expect(formatNumberWithOrdinal(1, 'es')).toEqual('1.º');
      expect(formatNumberWithOrdinal(2, 'es')).toEqual('2.º');
      expect(formatNumberWithOrdinal(12, 'es')).toEqual('12.º');
    });

    test('should skip attempt for unknown locales', async () => {
      expect(formatNumberWithOrdinal(1, 'ga')).toEqual('1');
      expect(formatNumberWithOrdinal(2, 'ga')).toEqual('2');
      expect(formatNumberWithOrdinal(12, 'ga')).toEqual('12');
    });
  });

  describe('Skolem processing', () => {
    test('should create UUID', () => {
      expect(createUuid()).toContain('_');
    });

    test('should shorten UUIDs', () => {
      expect(shortenUuid('c203950f_b7a0_425b_8b22_4ca7c9f2c5f8')).toBe(
        '?c2...c5f8?',
      );

      expect(shortenUuid(LIT_SKOLEM_UUID_TEST_VALUE)).toBe('?12...34-A?');
    });

    test('should tell us if an IRI is a LIT skolem or not', () => {
      expect(
        isLitSkolem(
          'https://w3id.org/lit/vocab/lit_core/_Host_3rdParty/.well-known/lit_skolem/c203950f_b7a0_425b_8b22_4ca7c9f2c5f8',
        ),
      ).toBeTruthy();
      expect(
        isLitSkolem(
          'https://.well-known/lit_skolem/c203950f_b7a0_425b_8b22_4ca7c9f2c5f8',
        ),
      ).toBeTruthy();

      // Invalid IRI.
      expect(
        isLitSkolem(
          '.well-known/lit_skolem/c203950f_b7a0_425b_8b22_4ca7c9f2c5f8',
        ),
      ).toBeFalsy();

      // UUID component fine, but no 'well-known' path.
      expect(isLitSkolem('c203950f_b7a0_425b_8b22_4ca7c9f2c5f8')).toBeFalsy();

      // UUID component fine, 'well-known' present, but not final part of
      // path.
      expect(
        isLitSkolem(
          'https://w3id.org/lit/vocab/lit_core/_Host_3rdParty/.well-known/lit_skolem/X/c203950f_b7a0_425b_8b22_4ca7c9f2c5f8',
        ),
      ).toBeFalsy();
      expect(
        isLitSkolem(
          'https://w3id.org/lit/vocab/lit_core/_Host_3rdParty/.well-known/lit_skolemX/c203950f_b7a0_425b_8b22_4ca7c9f2c5f8',
        ),
      ).toBeFalsy();
    });
  });

  describe('Format skolems for readability', () => {
    test('should reformat LIT-skolem UUID IRIs to be more human-readable', () => {
      // Just for coverage!
      expect(LIT_SKOLEM_NON_RESOLVABLE_BASE_IRI).toBeDefined();
      expect(LIT_ROUTE_ROOT_VOCAB).toBeDefined();

      const randomDid = `did:web:example.com/test/`;
      let uuidPos = positionOfUuidIfLitSkolem(randomDid);
      expect(uuidPos).toBe(-1);

      const uuidOf36Chars = `0d220184-97d7-42d7-8b02-659fb940365`;
      const nonLitSkolem = `http://example.com/.well-known/SteveH/${uuidOf36Chars}`;
      uuidPos = positionOfUuidIfLitSkolem(nonLitSkolem);
      expect(uuidPos).toBe(-1);

      const litSkolem = `https://does-not-matter.ie/pathA/${LIT_SKOLEM_WELL_KNOWN_PATH}/${uuidOf36Chars}`;
      uuidPos = positionOfUuidIfLitSkolem(litSkolem);
      expect(formatUuidIfLitSkolem(litSkolem, uuidPos)).toBe(
        `...${uuidOf36Chars.substring(uuidOf36Chars.length - 4)}`,
      );
    });
  });

  describe('Encode and decode HTML', () => {
    test('should encode HTML', () => {
      expect(encodeHtml('Hello')).toBe('Hello');
      expect(encodeHtml(`1, 2, '3',\n "4", <5>,\n & 6`)).toBe(
        '1, 2, &#39;3&#39;,<br> &quot;4&quot;, &lt;5&gt;,<br> &amp; 6',
      );
    });

    test('should decode HTML', () => {
      expect(decodeHtml('Hello')).toBe('Hello');
      expect(
        decodeHtml(
          '1, 2, &#39;3&#39;,<br> &quot;4&quot;, &lt;5&gt;,<br> &amp; 6',
        ),
      ).toBe(`1, 2, '3',\n "4", <5>,\n & 6`);
    });
  });

  describe('Scanning vocabs', () => {
    test('should find term in vocab by IRI', () => {
      expect(
        lookupVocabTermByIri(
          LIT_VOCAB_FOR_TESTING.termForTests.value,
          LIT_VOCAB_FOR_TESTING,
        ).asEnglish.label,
      ).toBe('Term for tests');
    });

    test('should throw an Error if term not in vocab', () => {
      expect(() =>
        lookupVocabTermByIri(
          'test://Not-In-Vocab.com/term',
          // Search across multiple vocabs (doesn't matter that they're the same!).
          LIT_VOCAB_FOR_TESTING,
          LIT_VOCAB_FOR_TESTING,
          LIT_VOCAB_FOR_TESTING,
        ),
      ).toThrow('Failed to find the vocab term ');
    });

    test('should find terms in vocabs', () => {
      const existingPrefixes = new LitPrefixMap();

      // Check an empty object (should have no terms!).
      scanVocabForPrefixableTerms(
        {},
        existingPrefixes,
        ['https://w3id.org/lit/vocab/lit_core/HostComponent'],
        ['https://w3id.org/lit/vocab/lit_core/HostComponentEntrypoint'],
      );
      expect(existingPrefixes.size).toBe(0);

      scanVocabForPrefixableTerms(
        LIT_VOCAB_FOR_TESTING,
        existingPrefixes,
        ['https://w3id.org/lit/vocab/lit_core/HostComponent'],
        ['https://w3id.org/lit/vocab/lit_core/HostComponentEntrypoint'],
      );
      expect(existingPrefixes.size).toBe(2);
    });

    test('should ignore vocab object without Namespace IRI', () => {
      const prefixMap = new Map([['test://Namespace.com/', 'NAMESPACE_IRI']]);
      registerVocabPrefixes(prefixMap, [
        { NAMESPACE_IRI: 'test://Namespace.com/' },
      ]);
      expect(prefixMap.size).toBe(1);
    });

    test('should register prefixes from new vocab (using default term types)', () => {
      const prefixMap = new Map();
      registerVocabPrefixes(prefixMap, [LIT_VOCAB_FOR_TESTING]);

      expect(prefixMap.size).toBe(4);
      expect(prefixMap.has(LIT_VOCAB_FOR_TESTING.NAMESPACE_IRI)).toBeTruthy();
    });

    test('should reference vocabulary class from vocab instance', () => {
      expect(LIT_VOCAB_FOR_TESTING_instance._vocabClazz).toBe(
        LIT_VOCAB_FOR_TESTING,
      );
    });
  });

  describe('Splitting IRI by namespace', () => {
    test('should split IRI', () => {
      const result1 = splitIriByNamespace('https://ex.com/vocab/myTerm');
      expect(result1.namespaceIri).toBe('https://ex.com/vocab/');
      expect(result1.localName).toBe('myTerm');

      const result2 = splitIriByNamespace('https://ex.com/vocab#myTerm');
      expect(result2.namespaceIri).toBe('https://ex.com/vocab#');
      expect(result2.localName).toBe('myTerm');
    });
  });

  describe('Parsing fancy date strings', () => {
    test('should parse date', () => {
      // We need to be aware here that the locale settings (specifically the
      // timezone) on the machine running this test can affect the formatting
      // of dates, so we just test for what we think is 'safe' regardless of local timezone
      const parsedDate = parseFancyDate('Wednesday, Oct 1st, 2025');
      expect(
        parsedDate.toString().startsWith('Wed Oct 01 2025 00:00:00'),
      ).toBeTruthy();
    });

    test('should throw on invalid date', () => {
      const input = "This ain't no date!";
      expect(() => parseFancyDate("This ain't no date!")).toThrow(
        `Cannot parse invalid date: [${input}].`,
      );
    });
  });

  describe('RDF Terms as canonical strings', () => {
    test('should produce different strings', () => {
      expect(termKey(DataFactoryN3.namedNode('test://iri.com/'))).toContain(
        'test://iri.com/',
      );
      expect(termKey(DataFactoryN3.blankNode())).toContain('B');
      expect(termKey(DataFactoryN3.literal('123'))).toContain('#string');
      expect(termKey(DataFactoryN3.literal('123', 'en'))).toContain('@en');
      expect(
        termKey(
          DataFactoryN3.literal(
            '123',
            'http://www.w3.org/2001/XMLSchema#integer',
          ),
        ),
      ).toContain('#integer');
      expect(termKey(DataFactoryN3.blankNode())).toContain('B');
      expect(termKey(DataFactoryN3.defaultGraph())).toBe('D');

      expect(termKey(DataFactoryN3.variable('var'))).toBe('var');
    });
  });

  describe('Prefix matching', () => {
    test('should serialize empty dataset as empty Trig string', async () => {
      const potentialPrefixes = new LitPrefixMap([
        ['test://matching.com/', 'lit_test'],
      ]);
      const prefixesUsed = new LitPrefixMap();
      checkIfIriMatchesAnyPrefix(
        potentialPrefixes,
        'test://matching.com/someSubject',
        prefixesUsed,
      );
      expect(prefixesUsed.size).toBe(1);

      // Appplying the same prefix again should have no effect on the used
      // prefixes.
      checkIfIriMatchesAnyPrefix(
        potentialPrefixes,
        'test://matching.com/someSubject',
        prefixesUsed,
      );
      expect(prefixesUsed.size).toBe(1);

      // Should not find for this IRI.
      checkIfIriMatchesAnyPrefix(
        potentialPrefixes,
        'test://NOT-FOUND.com/someSubject',
        prefixesUsed,
      );
      expect(prefixesUsed.size).toBe(1);
    });
  });

  describe('Converting IRIs to strings', () => {
    test("should handle 'undefined'", () => {
      expect(convertIriToDisplayString(undefined, new Map())).toBe(
        `<${LIT_CURIE_UNDEFINED_IRI}>`,
      );
    });

    test("should handle 'null'", () => {
      expect(convertIriToDisplayString(null, new Map())).toBe(
        `<${LIT_MARKER_NULL_IRI}>`,
      );
    });

    test('should handle Blank Node', () => {
      const blankNode = DataFactoryN3.blankNode();
      expect(convertIriToDisplayString(blankNode, new Map())).toBe(
        `<${LIT_CURIE_BLANK_NODE_STRING}${blankNode.value}>`,
      );
    });

    test('should handle Named Node', () => {
      const namedNode = DataFactoryN3.namedNode('test://whatever.com/');
      expect(convertIriToDisplayString(namedNode, new Map())).toBe(
        `<${namedNode.value}>`,
      );
    });

    test('should CURIE Named Node and update prefixes used (if given)', () => {
      // Should CURIE even without 'prefixes used.'
      expect(
        convertIriToDisplayString(
          DataFactoryN3.namedNode('test://whatever.com/term'),
          new Map([['test://whatever.com/', 'testing']]),
        ),
      ).toBe(`testing:term`);

      // Should update our prefixes used if provided.
      const prefixesUsed = new Map();
      convertIriToDisplayString(
        DataFactoryN3.namedNode('test://whatever.com/term'),
        new Map([['test://whatever.com/', 'testing']]),
        prefixesUsed,
      );
      expect(prefixesUsed.get('test://whatever.com/')).toBe('testing');
    });

    test('should override the shortening of LIT skolems', () => {
      const iri = DataFactoryN3.namedNode(
        `test://whatever.com/${LIT_SKOLEM_WELL_KNOWN_PATH}term`,
      );
      expect(convertIriToDisplayString(iri, new Map(), undefined, false)).toBe(
        `<${iri.value}>`,
      );
    });

    test('should shorten LIT skolem', () => {
      const path = `test://whatever.com/${LIT_SKOLEM_WELL_KNOWN_PATH}`;
      const iri = DataFactoryN3.namedNode(
        `${path}123456789-123456789-123456789-12345`,
      );
      expect(convertIriToDisplayString(iri, new Map(), undefined, true)).toBe(
        `<${path}?12...2345?>`,
      );
    });
  });

  describe('Incrementing string', () => {
    test('increments A to B', () => {
      expect(incrementString('A')).toBe('B');
    });

    test('increments Y to Z', () => {
      expect(incrementString('Y')).toBe('Z');
    });

    test('increments Z to AA', () => {
      expect(incrementString('Z')).toBe('AA');
    });

    test('increments AA to AB', () => {
      expect(incrementString('AA')).toBe('AB');
    });

    test('increments AZ to BA', () => {
      expect(incrementString('AZ')).toBe('BA');
    });

    test('increments ZZ to AAA', () => {
      expect(incrementString('ZZ')).toBe('AAA');
    });

    test('increments AAZ to ABA', () => {
      expect(incrementString('AAZ')).toBe('ABA');
    });

    test('produces a correct sequence from A', () => {
      let current = 'A';
      const sequence = [current];
      for (let i = 0; i < 29; i++) {
        current = incrementString(current);
        sequence.push(current);
      }
      expect(sequence).toEqual([
        'A',
        'B',
        'C',
        'D',
        'E',
        'F',
        'G',
        'H',
        'I',
        'J',
        'K',
        'L',
        'M',
        'N',
        'O',
        'P',
        'Q',
        'R',
        'S',
        'T',
        'U',
        'V',
        'W',
        'X',
        'Y',
        'Z',
        'AA',
        'AB',
        'AC',
        'AD',
      ]);
    });
  });

  describe('KeyMiror tests', () => {
    test('should create simple lookup structure', () => {
      const testData = keyMirror(['StateChange', 'TogglePreference']);

      expect(testData.StateChange).toBe('StateChange');
    });

    test('should cover constant usage', () => {
      expect(DEMO_APP_ROUTES).toBeDefined();
    });
  });

  describe('Build route tests', () => {
    test('should build route', () => {
      expect(buildRoute('test://base.com', 'route1')).toBe(
        'test://base.com/route1',
      );
    });
  });

  describe('Build incoming route URL tests', () => {
    test('should create URL', () => {
      expect(buildIncomingRouteUrl('test://base.com/', 'route1')).toBe(
        'test://base.com/route1',
      );
      expect(() =>
        buildIncomingRouteUrl('test://base.com/', undefined),
      ).toThrow('Fail fast - no route provided ');
    });
  });
});
