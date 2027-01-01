/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import { LitVocab } from './LitVocab.js';
import { LitVocabTermJson } from './LitVocabTermJson.js';

/**
 *  Create a trivial test vocabulary implementation.
 */
export class LIT_VOCAB_FOR_TESTING implements LitVocab {
  static readonly PREFERRED_PREFIX: string = 'lit_simple_for_testing';
  static readonly NAMESPACE_IRI: string =
    'test://deliberately-not-resolvable.com/lit_simple_for_testing_vocab/';

  get _preferredPrefix(): string {
    return LIT_VOCAB_FOR_TESTING.PREFERRED_PREFIX;
  }

  get _namespaceIri(): string {
    return LIT_VOCAB_FOR_TESTING.NAMESPACE_IRI;
  }

  get _vocabClazz(): object {
    return LIT_VOCAB_FOR_TESTING;
  }

  NS(localName: string): string {
    return `${this._namespaceIri}${localName}`;
  }

  static termForTests = new LitVocabTermJson(
    `${LIT_VOCAB_FOR_TESTING.NAMESPACE_IRI}termForTests`,
    {
      'rdf:type': ['http://www.w3.org/1999/02/22-rdf-syntax-ns#Property'],
      'rdfs:label': {
        en: ['Term for tests'],
        fr: ['Terme pour les tests'],
        es: ['Plazo para pruebas'],
      },
      'skos:definition': {
        en: ['This term is intended for LIT test use.'],
        fr: ['Ce terme est destiné à être utilisé dans le cadre du test LIT.'],
      },
    } as never,
  );

  static _HC_forTests = new LitVocabTermJson(
    `${LIT_VOCAB_FOR_TESTING.NAMESPACE_IRI}_HC_forTests`,
    {
      'rdf:type': ['https://w3id.org/lit/vocab/lit_core/HostComponent'],
      'rdfs:label': {
        en: ['Host Component for tests'],
      },
    } as never,
  );

  // When scanning for 'types', we should skip this term completely. 
  static termWithNoType = new LitVocabTermJson(
    `${LIT_VOCAB_FOR_TESTING.NAMESPACE_IRI}termWithNoType`,
    {
      'rdfs:label': {
        en: ['Test term without any RDF type'],
      },
    } as never,
  );

  static _HC_entrypoint_forTests = new LitVocabTermJson(
    `${LIT_VOCAB_FOR_TESTING.NAMESPACE_IRI}_HC_entrypoint_forTests`,
    {
      'rdf:type': [
        'https://w3id.org/lit/vocab/lit_core/HostComponentEntrypoint',
      ],
      'rdfs:label': {
        en: ['Host Component Entrypoint for tests'],
      },
      'skos:definition': {
        '': ['This entrypoint term is intended for LIT test use.'],
      },
      'lit:iriGenerationPrefix': {
        '': ['lit_test_prefix'],
      },
    } as never,
  );
}

export const LIT_VOCAB_FOR_TESTING_instance = new LIT_VOCAB_FOR_TESTING();

// Wire up our included vocab terms to this containing/defining vocab.
LIT_VOCAB_FOR_TESTING.termForTests.setVocab(LIT_VOCAB_FOR_TESTING_instance);
LIT_VOCAB_FOR_TESTING._HC_forTests.setVocab(LIT_VOCAB_FOR_TESTING_instance);
