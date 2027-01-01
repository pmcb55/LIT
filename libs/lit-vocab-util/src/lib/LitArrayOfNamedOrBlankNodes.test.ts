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

import { LitArrayOfNamedOrBlankNodes } from './LitArrayOfNamedOrBlankNodes';

describe('NamedNode collection tests', () => {
  test('should test empty collection, and then adding one', () => {
    expect(LitArrayOfNamedOrBlankNodes.from([]).length).toBe(0);

    const nodes = LitArrayOfNamedOrBlankNodes.empty();
    expect(nodes.length).toBe(0);

    const namedNode = DataFactoryN3.namedNode('test://vocab.com/termA');
    expect(nodes.includes(namedNode)).toBeFalsy();

    nodes.push(namedNode);
    expect(nodes.length).toBe(1);
    expect(nodes.includes(namedNode)).toBeTruthy();
  });

  test('should test initialization with a NamedNode', () => {
    const namedNode = DataFactoryN3.namedNode('test://vocab.com/termA');
    const nodes = LitArrayOfNamedOrBlankNodes.from([namedNode]);

    expect(nodes.includes(namedNode)).toBeTruthy();

    expect(nodes.asArray()).toEqual(expect.arrayContaining([namedNode]));
  });

  test('should test iterating over NamedNodes', () => {
    const namedNode1 = DataFactoryN3.namedNode('test://vocab.com/termA');
    const namedNode2 = DataFactoryN3.namedNode('test2://vocab2.com/termB');
    const nodes = LitArrayOfNamedOrBlankNodes.from([namedNode1, namedNode2]);

    for (const node of nodes) {
      expect(nodes.includes(node)).toBeTruthy();
    }
  });

  test('should test iterating using methods', () => {
    const namedNode1 = DataFactoryN3.namedNode('test://vocab.com/termA');
    const namedNode2 = DataFactoryN3.namedNode('test2://vocab2.com/termB');
    const nodes = LitArrayOfNamedOrBlankNodes.from([namedNode1, namedNode2]);

    nodes.forEach((node) => {
      expect(nodes.includes(node)).toBeTruthy();
    });

    expect(nodes.some((node) => node.equals(namedNode1))).toBeTruthy();
    expect(
      nodes.some((node) =>
        node.equals(DataFactoryN3.namedNode('test3://vocab3.com/termC')),
      ),
    ).toBeFalsy();

    expect(nodes.filter((node) => node.equals(namedNode1)).length).toBe(1);
    expect(
      nodes.filter((node) =>
        node.equals(DataFactoryN3.namedNode('test3://vocab3.com/termC')),
      ).length,
    ).toBe(0);
  });
});
