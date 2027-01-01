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

import {
  LitMapNamedNode,
  LitMapNamedNodeOrBlankNode,
  LitMapNamedGraph,
  LitMapTerm,
  LitMapSubject,
  LitMapSubjectOrObject,
} from './LitMapTerm.js';

describe('LitMapTerm test suite', () => {
  describe('Generic Term tests', () => {
    test('should initialize our map, add and test existence of various RDF/JS Term types', () => {
      const keyTerm1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testKey1',
      );
      const keyTerm2 = DataFactoryN3.namedNode(
        'test://some-domain.com/testKey2',
      );

      const map = new LitMapTerm<Term, string>();
      expect(map.has(keyTerm1)).toBeFalsy();
      map.set(keyTerm1, 'Hello');
      expect(map.has(keyTerm1)).toBeTruthy();
      expect(map.get(keyTerm1)).toBe('Hello');

      expect(map.has(keyTerm2)).toBeFalsy();
      expect(map.get(keyTerm2)).toBeUndefined();

      map.set(keyTerm2, 'World!');
      expect(map.has(keyTerm2)).toBeTruthy();
      expect(map.get(keyTerm2)).toBe('World!');
    });

    test('should fail known-to-exist get if not there', () => {
      const keyTerm1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testKey1',
      );
      const keyTerm2 = DataFactoryN3.namedNode(
        'test://some-domain.com/testKey2',
      );
      const map = new LitMapTerm<Term, string>([[keyTerm1, 'hello']]);
      expect(map.getKnownToExist(keyTerm1)).toBe('hello');

      expect(() => map.getKnownToExist(keyTerm2)).toThrow(
        'but no value found!',
      );
    });

    test('should exercise operations', () => {
      const keyTerm1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testKey1',
      );
      const keyTerm2 = DataFactoryN3.namedNode(
        'test://some-domain.com/testKey2',
      );

      const map = new LitMapTerm<Term, { field1: boolean; field2: string }>([
        [keyTerm1, { field1: true, field2: 'Hello' }],
      ]);
      expect(map.size).toBe(1);
      expect(map.has(keyTerm1)).toBeTruthy();
      expect(map.delete(keyTerm1)).toBeTruthy();

      expect(map.delete(keyTerm2)).toBeFalsy();
      map.set(keyTerm2, { field1: false, field2: 'Whatever!' });
      expect(map.delete(keyTerm2)).toBeTruthy();
      expect(map.size).toBe(0);

      map.set(keyTerm1, { field1: false, field2: 'Hello second time' });
      map.set(keyTerm2, { field1: true, field2: 'Hello' });

      expect(Array.from(map.keys()).length).toBe(2);
      expect(Array.from(map.values()).length).toBe(2);
      expect(Array.from(map.entries()).length).toBe(2);
      expect([...map].length).toBe(2);

      map.delete(keyTerm2);
      map.forEach((value, key) => {
        expect(key.equals(keyTerm1)).toBeTruthy();
        expect(value.field1 === false).toBeTruthy();
        expect(value.field2 === 'Hello second time').toBeTruthy();
      });

      map.clear();
      expect(map.size).toBe(0);
    });
  });

  describe('Explicit Term types tests', () => {
    test('should only allow Named Nodes', () => {
      const testKey1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm1',
      );
      const testKey2 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm2',
      );

      const set = new LitMapNamedNode<number>([
        [testKey1, 10],
        [testKey2, 20],
      ]);
      expect(set.size).toBe(2);
      expect(set.has(testKey1)).toBeTruthy();
      expect(set.has(testKey2)).toBeTruthy();
    });

    test('should allow Named Nodes or Blank Nodes', () => {
      const testKey1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm1',
      );
      const testKey2 = DataFactoryN3.blankNode();

      const map = new LitMapNamedNodeOrBlankNode<number>([
        [testKey1, 10],
        [testKey2, 20],
      ]);
      expect(map.has(testKey1)).toBeTruthy();
      expect(map.has(testKey2)).toBeTruthy();
    });

    test('should allow Named Nodes or Default Graph', () => {
      const testKey1 = DataFactoryN3.namedNode(
        'test://some-domain.com/testTerm1',
      );
      const testKey2 = DataFactoryN3.defaultGraph();
      const testKey3 = DataFactoryN3.blankNode();

      const map = new LitMapNamedGraph<number>([
        [testKey1, 10],
        [testKey2, 20],
        [testKey3, 30],
      ]);
      expect(map.has(testKey1)).toBeTruthy();
      expect(map.has(testKey2)).toBeTruthy();
      expect(map.has(testKey3)).toBeTruthy();

      expect(map.get(testKey3)).toBe(30);
    });
  });

  test('should allow Subject', () => {
    const testKey1 = DataFactoryN3.namedNode(
      'test://some-domain.com/testTerm1',
    );
    const testKey2 = DataFactoryN3.blankNode();

    const map = new LitMapSubject<number>([
      [testKey1, 10],
      [testKey2, 30],
    ]);
    expect(map.has(testKey1)).toBeTruthy();
    expect(map.has(testKey2)).toBeTruthy();

    expect(map.get(testKey2)).toBe(30);
  });

  test('should allow Subject or Object', () => {
    const testKey1 = DataFactoryN3.namedNode(
      'test://some-domain.com/testTerm1',
    );
    const testKey2 = DataFactoryN3.blankNode();

    const map = new LitMapSubjectOrObject<number>([
      [testKey1, 10],
      [testKey2, 30],
    ]);
    expect(map.has(testKey1)).toBeTruthy();
    expect(map.has(testKey2)).toBeTruthy();

    expect(map.get(testKey2)).toBe(30);
  });
});
