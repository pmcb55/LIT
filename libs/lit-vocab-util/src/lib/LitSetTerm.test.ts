/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import type { Term } from '@rdfjs/types';

// For these tests, we need some (any!) RDF/JS implementation to provide the
// necessary factory implementations.
import { DataFactory as DataFactoryN3 } from 'n3';

import { LIT_VOCAB_FOR_TESTING } from './LIT_VOCAB_FOR_TESTING.js';

import {
  LitSetNamedNode,
  LitSetNamedNodeOrBlankNode,
  LitSetNamedGraph,
  LitSetTerm,
  LitSetVocabTerm,
  LitSetSubject,
} from './LitSetTerm.js';

describe('LitSetTerm test suite', () => {
  describe('Generic LitSetTerm tests', () => {
    test('should initialize our set, add and test existence of various RDFJS Term types', () => {
      const testTerm1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm1',
      );
      const testTerm2 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm2',
      );

      const set = new LitSetTerm<Term>();
      expect(set.has(testTerm1)).toBeFalsy();
      set.add(testTerm1);
      expect(set.has(testTerm1)).toBeTruthy();

      expect(set.has(testTerm2)).toBeFalsy();
      set.add(testTerm2);
      expect(set.has(testTerm2)).toBeTruthy();
    });

    test('should exercise LitSetTerm operations', () => {
      const testTerm1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm1',
      );
      const testTerm2 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm2',
      );

      const set = new LitSetTerm<Term>([testTerm1]);
      expect(set.size).toBe(1);
      expect(set.has(testTerm1)).toBeTruthy();
      expect(set.delete(testTerm1)).toBeTruthy();

      expect(set.delete(testTerm2)).toBeFalsy();
      set.add(testTerm2);
      expect(set.delete(testTerm2)).toBeTruthy();
      expect(set.size).toBe(0);

      set.add(testTerm1);
      set.add(testTerm2);

      expect(Array.from(set.keys()).length).toBe(2);
      expect(Array.from(set.entries()).length).toBe(2);

      set.delete(testTerm2);
      set.forEach((term) => expect(term.equals(testTerm1)));
    });
  });

  describe('Explicit Term types tests', () => {
    test('should only allow Named Nodes', () => {
      const testTerm1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm1',
      );
      const testTerm2 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm2',
      );

      const set = new LitSetNamedNode([testTerm1, testTerm2]);
      expect(set.size).toBe(2);
      expect(set.has(testTerm1)).toBeTruthy();
      expect(set.has(testTerm2)).toBeTruthy();
    });

    test('should allow Named Nodes or Blank Nodes', () => {
      const testTerm1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm1',
      );
      const testTerm2 = DataFactoryN3.blankNode();

      const set = new LitSetNamedNodeOrBlankNode([testTerm1, testTerm2]);
      expect(set.has(testTerm1)).toBeTruthy();
      expect(set.has(testTerm2)).toBeTruthy();
    });

    test('should allow Named Nodes or Default Graph', () => {
      const testTerm1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm1',
      );
      const testTerm2 = DataFactoryN3.defaultGraph();

      const set = new LitSetNamedGraph([testTerm1, testTerm2]);
      expect(set.has(testTerm1)).toBeTruthy();
      expect(set.has(testTerm2)).toBeTruthy();
    });

    test('should allow Subjects', () => {
      const set = new LitSetSubject([LIT_VOCAB_FOR_TESTING.termForTests]);
      expect(set.has(LIT_VOCAB_FOR_TESTING.termForTests)).toBeTruthy();
    });

    test('should allow LIT Vocab Terms', () => {
      const set = new LitSetVocabTerm([LIT_VOCAB_FOR_TESTING.termForTests]);
      expect(set.has(LIT_VOCAB_FOR_TESTING.termForTests)).toBeTruthy();
    });
  });
});
