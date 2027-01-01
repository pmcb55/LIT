/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

// For these tests, we need some (any!) RDF/JS implementation to provide the
// necessary factory implementations.
import { DataFactory as DataFactoryN3 } from 'n3';

import { LitVocabTermJson } from './LitVocabTermJson.js';
import {
  LIT_VOCAB_FOR_TESTING,
  LIT_VOCAB_FOR_TESTING_instance,
} from './LIT_VOCAB_FOR_TESTING.js';
import {
  LIT_CURIE_BLANK_NODE_STRING,
  LIT_CURIE_UNDEFINED_IRI,
  LIT_DEFAULT_COLLECTION_SEQUENCE_NUMBER_START,
  LIT_DEFAULT_FOCUS_STACK_RESERVED_DATASETS,
  LIT_DEFAULT_FOCUS_STACK_RESERVED_NODES,
  LIT_DEFAULT_OPTIONALITY_IF_NOT_EXPLICIT,
  LIT_DEFAULT_SKOLEM_UNIQUENESS_PREFIX_PROCESS,
  LIT_DEFAULT_TIMESTAMP_FORMAT,
  LIT_MARKER_DEFAULT_NAMED_GRAPH,
  LIT_MARKER_HTML_OUTPUT,
  LIT_MARKER_NO_LOCALE,
  LIT_MARKER_NULL_IRI,
  LIT_SKOLEM_PREFIX_FOR_PREFIXES,
  LIT_TIMESTAMP_FORMAT_USE_LOCALE,
} from './LitVocabTerm.js';

/**
 * This Turtle snippet can help to illustrate some of the usage patterns below,
 * with the term 'ex:name' defined as the constant 'TEST_TERM_IRI'.
 *
 *   prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
 *   prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#>
 *   prefix skos: <http://www.w3.org/2004/02/skos/core#>
 *   prefix test: <test://iri.com/>
 *
 *   test:myTerm a rdf:Property ;
 *     rdfs:label "Name", "First name"@en, "Nombre"@es ;
 *     skos:definition "Message with two params, the first: {{0}} and the second: {{1}}."@en .
 */
const TEST_TERM_LOCAL_NAME = `myTerm`;
const TEST_TERM_IRI = `test://iri.com/${TEST_TERM_LOCAL_NAME}`;

describe('LitVocabTerm tests', () => {
  // Just for coverage.
  expect(LIT_TIMESTAMP_FORMAT_USE_LOCALE).toBeDefined();
  expect(LIT_DEFAULT_TIMESTAMP_FORMAT).toBeDefined();
  expect(LIT_SKOLEM_PREFIX_FOR_PREFIXES).toBeDefined();
  expect(LIT_CURIE_BLANK_NODE_STRING).toBeDefined();
  expect(LIT_CURIE_UNDEFINED_IRI).toBeDefined();
  expect(LIT_MARKER_NULL_IRI).toBeDefined();
  expect(LIT_MARKER_DEFAULT_NAMED_GRAPH).toBeDefined();
  expect(LIT_MARKER_HTML_OUTPUT).toBeDefined();
  expect(LIT_DEFAULT_FOCUS_STACK_RESERVED_DATASETS).toBeDefined();
  expect(LIT_DEFAULT_FOCUS_STACK_RESERVED_NODES).toBeDefined();
  expect(LIT_DEFAULT_OPTIONALITY_IF_NOT_EXPLICIT).toBeDefined();
  expect(LIT_DEFAULT_COLLECTION_SEQUENCE_NUMBER_START).toBeDefined();
  expect(LIT_DEFAULT_SKOLEM_UNIQUENESS_PREFIX_PROCESS).toBeDefined();

  describe('Constructor tests', () => {
    test('should support creating a term using a string IRI', () => {
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(myTerm.value).toBe(TEST_TERM_IRI);
    });

    test('should return term IRI as a string', () => {
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(myTerm.iriAsString).toBe(TEST_TERM_IRI);
    });

    test('should return term IRI as a string', () => {
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(myTerm.toString()).toBe(TEST_TERM_IRI);

      // TODO: Ideally this usage would work in TypeScipt too (it works in
      //  JavaScript), but it results in the following error:
      //  "error TS2538: Type 'VocabTerm' cannot be used as an index type."
      // const obj = { termIri: "test value" };
      // expect(obj[myTerm]).toEqual("test value");
    });

    test('should be an RDF/JS NamedNode', () => {
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(myTerm.termType).toBe('NamedNode');
      expect(myTerm.value).toBe(TEST_TERM_IRI);

      // TODO: Ideally this usage would work in TypeScipt too (it works in
      //  JavaScript), but it results in the following error:
      //  "error TS2538: Type 'VocabTerm' cannot be used as an index type."
      // const obj = { termIri: "test value" };
      // expect(obj[myTerm]).toEqual("test value");
    });

    test('should meet sanity checks', () => {
      // Sanity checks (and to get 100% coverage tests...!).
      expect(LIT_VOCAB_FOR_TESTING_instance._namespaceIri).toBe(
        LIT_VOCAB_FOR_TESTING.NAMESPACE_IRI,
      );
      expect(LIT_VOCAB_FOR_TESTING_instance._preferredPrefix).toBe(
        LIT_VOCAB_FOR_TESTING.PREFERRED_PREFIX,
      );
      expect(LIT_VOCAB_FOR_TESTING_instance.NS('whatever')).toContain(
        'whatever',
      );
    });
  });

  describe('Working with containing or defining vocab', () => {
    test('should throw if no vocab reference provided', () => {
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(() => myTerm.vocab).toThrow(
        'this term was never provided with any vocabulary reference',
      );
    });

    test('should reference our vocab', () => {
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      myTerm.setVocab(LIT_VOCAB_FOR_TESTING_instance);
      expect(myTerm.vocab).toBe(LIT_VOCAB_FOR_TESTING_instance);
    });
  });

  describe('Working with Constants', () => {
    test('should get string from a vocab constant string', () => {
      const constantValue = 'Some constant string value...';
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdf:type': [
          'https://inrupt.com/vocab/tool/artifact_generator/ConstantString',
        ],
        'skos:definition': {
          '': [constantValue],
        },
      } as never);

      expect(myTerm.isConstant).toBeTruthy();
      expect(myTerm.asConstantString).toBe(constantValue);
    });

    test('should get Literal from constant string', () => {
      const constantValue = 'Some constant string value...';
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdf:type': [
          'https://inrupt.com/vocab/tool/artifact_generator/ConstantString',
        ],
        'skos:definition': {
          '': [constantValue],
        },
      } as never);

      const myTermAsConstant = myTerm.asConstantStringLiteral(DataFactoryN3);

      // Use the RDF/JS spec-defined '.equals()' method on the Literal
      // interface to compare our value to one created directly by our data
      // factory.
      expect(
        myTermAsConstant.equals(DataFactoryN3.literal(constantValue)),
      ).toBeTruthy();
    });

    test('should throw if no definition with no language tag for constant string', () => {
      const constantValue = 'Some constant string value...';
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdf:type': [
          'https://inrupt.com/vocab/tool/artifact_generator/ConstantString',
        ],
        'skos:definition': {
          en: [constantValue],
        },
      } as never);

      expect(() => myTerm.asConstantStringLiteral(DataFactoryN3)).toThrow(
        'Cannot treat this vocab term ',
      );

      expect(() => myTerm.asConstantNamedNode(DataFactoryN3)).toThrow(
        'Cannot treat this vocab term ',
      );

      expect(() => myTerm.asConstantString).toThrow(
        'Cannot treat this vocab term ',
      );
    });

    test('should get NamedNode from constant IRI', () => {
      const constantValue = 'https://some-constant-iri.com';
      const myTerm = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdf:type': [
          'https://inrupt.com/vocab/tool/artifact_generator/ConstantIri',
        ],
        'skos:definition': {
          '': [constantValue],
        },
      } as never);

      const myTermAsConstant = myTerm.asConstantNamedNode(DataFactoryN3);

      // Use the RDF/JS spec-defined '.equals()' method on the Literal
      // interface to compare our value to one created directly by our data
      // factory.
      expect(
        myTermAsConstant.equals(DataFactoryN3.namedNode(constantValue)),
      ).toBeTruthy();
    });
  });

  describe('Strict support', () => {
    test('should throw if mandatory and no label/comment/message and strict', () => {
      const term = new LitVocabTermJson(TEST_TERM_IRI, {} as never);

      expect(() => term.mandatory.label).toThrow(TEST_TERM_IRI);
      expect(() => term.mandatory.asLanguage(['ga']).label).toThrow(
        'with preferred language tag [ga]',
      );

      expect(() => term.mandatory.comment).toThrow(TEST_TERM_IRI);
      expect(() => term.mandatory.messageWithoutParams).toThrow(TEST_TERM_IRI);
    });

    test('should reset mandatory to optional', () => {
      const term = new LitVocabTermJson(TEST_TERM_IRI, {} as never);

      expect(() => term.mandatory.label).toThrow(TEST_TERM_IRI);
      expect(term.mandatory.optional.comment).toBeUndefined();
    });
  });

  describe('Supports language fallbacks', () => {
    test('should support the shorthand asEnglish to get a value in english', () => {
      const irishLabel = 'Label as gaeilge...';
      const englishLabel = 'English label...';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdfs:label': { ga: [irishLabel], en: [englishLabel] },
      } as never);
      expect(term.asEnglish.label).toBe(englishLabel);
      expect(term.asLanguage(['ga']).label).toBe(irishLabel);
    });

    test('should handle no messages to fallback to', () => {
      const term = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(term.messageWithoutParams).toBeUndefined();
    });

    test('should fallback to English (if an English value exists)', () => {
      const irishLabel = 'Label as gaeilge...';
      const englishLabel = 'English label...';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'skos:definition': { ga: [irishLabel], en: [englishLabel] },
      } as never);
      expect(term.asLanguage(['fr']).messageWithoutParams).toBe(englishLabel);

      expect(
        term.disableLanguageFallback.asLanguage(['fr']).messageWithoutParams,
      ).toBeUndefined();
      expect(
        term.enableLanguageFallback.asLanguage(['fr']).messageWithoutParams,
      ).toBe(englishLabel);
    });

    test('should fallback to NoLocale (if no asked-for value or English value exists)', () => {
      const irishLabel = 'Label as gaeilge...';
      const noLocaleLabel = 'No locale at all label...';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'skos:definition': { ga: [irishLabel], '': [noLocaleLabel] },
      } as never);
      expect(term.asLanguage(['fr']).messageWithoutParams).toBe(noLocaleLabel);

      expect(
        term.disableLanguageFallback.asLanguage(['fr']).messageWithoutParams,
      ).toBeUndefined();
    });

    test('should just return generic message if optional and no fallbacks at all', () => {
      const irishLabel = 'Label as gaeilge...';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'skos:definition': { ga: [irishLabel] },
      } as never);
      expect(
        term.optional.asLanguage(['fr']).messageWithParams(),
      ).toBeUndefined();
    });

    test('should throw if mandatory and no fallbacks at all', () => {
      const irishLabel = 'Label as gaeilge...';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'skos:definition': { ga: [irishLabel] },
      } as never);
      expect(() =>
        term.mandatory.messageWithoutParamsInLanguage(['fr']),
      ).toThrow('with preferred language tag [fr]');
    });

    test('should throw if no fallbacks apply', () => {
      const irishLabel = 'Label as gaeilge...';
      const germanLabel = 'German label...';

      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'skos:definition': { de: [germanLabel], ga: [irishLabel] },
      } as never);
      expect(() =>
        term.mandatory.messageWithoutParamsInLanguage([
          'fr',
          'es',
          LIT_MARKER_NO_LOCALE,
          'it',
        ]),
      ).toThrow('with preferred language tags [fr, es, , it]');
    });

    test('should fallback multiple hops', () => {
      const irishLabel = 'Label as gaeilge...';
      const englishLabel = 'English label...';

      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'skos:definition': { en: [englishLabel], ga: [irishLabel] },
      } as never);
      expect(
        term.mandatory.messageWithoutParamsInLanguage(['fr', 'de', 'ga']),
      ).toBe(irishLabel);
    });
  });

  describe('Supports rdfs:comment', () => {
    test('should access comments in different languages', () => {
      const irishComment = 'Comment as gaeilge...';
      const englishComment = 'English comment...';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdfs:comment': {
          en: [englishComment],
          ga: [irishComment],
        },
      } as never);
      expect(
        () => term.disableLanguageFallback.asNoLanguage.mandatory.comment,
      ).toThrow('No comment ');

      expect(term.asEnglish.comment).toBe(englishComment);

      expect(term.asLanguage(['ga']).comment).toBe(irishComment);
    });
  });

  describe('Supports parameter placeholders in messages', () => {
    test('should access message definitions with languages and param placeholders', () => {
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'skos:definition': {
          en: ['Params test {{0}} and {{1}}'],
          es: ['Prueba de parámetros {{1}} y {{0}}'],
        },
      } as never);

      expect(term.asLanguage(['en']).messageWithParams('first', 'second')).toBe(
        'Params test first and second',
      );

      expect(term.asLanguage(['es']).messageWithParams('first', 'second')).toBe(
        'Prueba de parámetros second y first',
      );
      expect(term.messageWithParamsInLanguage(['es'], 'first', 'second')).toBe(
        'Prueba de parámetros second y first',
      );

      // Test for plural 'required params' in the error message if incorrect
      // number of params.
      expect(() => term.messageWithParams('first', 'second', 'third')).toThrow(
        'it requires [2] params and we received [3]',
      );
    });

    test('should throw if number of parameters does not match the number of message placeholders, and we only need one', () => {
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'skos:definition': {
          '': ['Params test {{0}}'],
        },
      } as never);

      expect(() => term.messageWithParams('first', 'second')).toThrow(
        'it requires [1] param and we received [2]',
      );

      expect(() => term.messageWithParams()).toThrow(
        'it requires [1] param and we received [0]',
      );
    });
  });

  describe('Implementing RDF/JS', () => {
    test('should be possible to test vocab term equality', () => {
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdfs:label': {
          en: ['test label...'],
        },
      } as never);

      const sameTermValues = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdfs:label': {
          en: ['test label...'],
        },
      } as never);

      const differentTermName = new LitVocabTermJson(`${TEST_TERM_IRI}_`, {
        'rdfs:label': {
          en: ['test label...'],
        },
      } as never);

      expect(term.equals(sameTermValues)).toBe(true);
      expect(term.equals(differentTermName)).toBe(false);
    });
  });

  describe('rdfs:seeAlso support', () => {
    test("should add and retrieve 'seeAlso' IRIs", () => {
      const emptyTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(emptyTerm.seeAlso.size).toBe(0);
      expect(() => emptyTerm.mandatory.seeAlso).toThrow(
        "No 'rdfs:seeAlso' values",
      );

      const relatedLink = 'https://related-link.com/details';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdfs:seeAlso': [relatedLink],
      } as never);

      const seeAlsoSet = term.seeAlso;
      expect(seeAlsoSet.size).toBe(1);
      expect(seeAlsoSet.has(relatedLink)).toBe(true);
    });
  });

  describe('rdfs:isDefinedBy support', () => {
    test("should add and retrieve 'isDefinedBy' IRIs", () => {
      const emptyTerm = new LitVocabTermJson(
        TEST_TERM_IRI,

        {} as never,
      );
      expect(emptyTerm.isDefinedBy.size).toBe(0);
      expect(() => emptyTerm.mandatory.isDefinedBy).toThrow(
        "No 'rdfs:isDefinedBy' values",
      );

      const definedByLink = 'https://defined-by-link.com/details';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdfs:isDefinedBy': [definedByLink],
      } as never);

      const isDefinedBySet = term.isDefinedBy;
      expect(isDefinedBySet.size).toBe(1);
      expect(isDefinedBySet.has(definedByLink)).toBe(true);
    });
  });

  describe('rdf:type support', () => {
    test("should add and retrieve 'rdf:type' IRIs", () => {
      const emptyTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(emptyTerm.type.size).toBe(0);
      expect(() => emptyTerm.mandatory.type).toThrow("No 'rdf:type' values");

      const typeLink = 'https://type-link.com/details';
      const term = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdf:type': [typeLink],
      } as never);

      const typeSet = term.type;
      expect(typeSet.size).toBe(1);
      expect(typeSet.has(typeLink)).toBe(true);
    });

    test('should know if term is an RDF Class or Property (as according to LIT-defined convention)', () => {
      const emptyTerm = new LitVocabTermJson(TEST_TERM_IRI, {} as never);
      expect(emptyTerm.type.size).toBe(0);
      expect(emptyTerm.isRdfClass).toBe(false);
      expect(emptyTerm.isRdfProperty).toBe(false);

      const termOfRandomType = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdf:type': ['https://type-link.com/details'],
      } as never);
      expect(termOfRandomType.isRdfClass).toBe(false);
      expect(termOfRandomType.isRdfProperty).toBe(false);

      const classTerm = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdf:type': ['http://www.w3.org/2000/01/rdf-schema#Class'],
      } as never);
      expect(classTerm.isRdfClass).toBe(true);
      expect(classTerm.isRdfProperty).toBe(false);

      const propertyTerm = new LitVocabTermJson(TEST_TERM_IRI, {
        'rdf:type': ['http://www.w3.org/1999/02/22-rdf-syntax-ns#Property'],
      } as never);
      expect(propertyTerm.isRdfClass).toBe(false);
      expect(propertyTerm.isRdfProperty).toBe(true);
    });
  });

  describe('Local name of IRI support', () => {
    test('should provide local name support', () => {
      expect(new LitVocabTermJson(TEST_TERM_IRI, {} as never).localName).toBe(
        TEST_TERM_LOCAL_NAME,
      );
    });
  });
});
