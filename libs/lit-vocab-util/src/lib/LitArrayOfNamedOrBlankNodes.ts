/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import type { BlankNode, NamedNode } from '@rdfjs/types';

import { ensureNamedNodeOrBlankNode } from './LitVocabUtil.js';

export class LitArrayOfNamedOrBlankNodes {
  private readonly items: (NamedNode<string> | BlankNode)[];

  private constructor(items: (NamedNode<string> | BlankNode)[]) {
    this.items = items;
  }

  static from(
    items: (NamedNode<string> | BlankNode)[] | LitArrayOfNamedOrBlankNodes,
  ): LitArrayOfNamedOrBlankNodes {
    const result = new LitArrayOfNamedOrBlankNodes([]);
    items.forEach((item) => {
      result.push(
        ensureNamedNodeOrBlankNode(
          'Creating LIT-restricted array of NamedNode or BNodes',
          item,
        ),
      );
    });
    return result;
  }

  static empty(): LitArrayOfNamedOrBlankNodes {
    return new LitArrayOfNamedOrBlankNodes([]);
  }

  asArray(): (NamedNode<string> | BlankNode)[] {
    return this.items;
  }

  includes(obj: NamedNode<string> | BlankNode): boolean {
    return this.items.some((item) => item.value === obj.value);
  }

  get length(): number {
    return this.items.length;
  }

  push(node: NamedNode<string> | BlankNode): this {
    this.items.push(node);
    return this;
  }

  /**
   * Implement iterator to allow for...of loops.
   */
  *[Symbol.iterator]() {
    yield* this.items;
  }

  // Add other methods as needed...

  forEach(
    callbackfn: (
      value: NamedNode<string> | BlankNode,
      index: number,
      array: LitArrayOfNamedOrBlankNodes,
    ) => void,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    thisArg?: any,
  ): void {
    this.items.forEach((value, index) => {
      callbackfn.call(thisArg, value, index, this);
    });
  }

  some(
    predicate: (
      value: NamedNode<string> | BlankNode,
      index: number,
      array: LitArrayOfNamedOrBlankNodes,
    ) => boolean,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    thisArg?: any,
  ): boolean {
    return this.items.some((value, index) => {
      return predicate.call(thisArg, value, index, this);
    });
  }

  // Filter elements
  filter(
    predicate: (
      value: NamedNode<string> | BlankNode,
      index: number,
      array: LitArrayOfNamedOrBlankNodes,
    ) => boolean,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    thisArg?: any,
  ): LitArrayOfNamedOrBlankNodes {
    const filtered = this.items.filter((value, index) => {
      return predicate.call(thisArg, value, index, this);
    });
    return LitArrayOfNamedOrBlankNodes.from(filtered);
  }
}
