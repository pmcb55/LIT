/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import type {
  BlankNode,
  NamedNode,
  Quad_Graph,
  Quad_Subject,
  Term,
} from '@rdfjs/types';

import { LitVocabTerm } from './LitVocabTerm.js';

/**
 * A value-based Set implementation based on RDF/JS Terms (as opposed to the
 * standard JavaScript Map which is only reference-based, and therefore can't
 * support equality tests of Terms using their inherent '.equals()' method).
 *
 * It works by implementing all the standard Set methods, but using an
 * internal Map implementation keyed on 'string', for which we use the Term's
 * unique '.value' property as the canonical, stable identity (which it is!).
 */
export class LitSetTerm<T extends Term> {
  private map = new Map<string, T>();

  constructor(initialValues?: Iterable<T>) {
    if (initialValues) {
      for (const value of initialValues) {
        this.add(value);
      }
    }
  }

  add(term: T): this {
    this.map.set(term.value, term);
    return this;
  }

  has(term: T): boolean {
    return this.map.has(term.value);
  }

  delete(value: T): boolean {
    return this.map.delete(value.value);
  }

  get size(): number {
    return this.map.size;
  }

  keys(): IterableIterator<T> {
    return this.map.values();
  }

  *entries(): IterableIterator<[T, T]> {
    for (const value of this.map.values()) {
      yield [value, value];
    }
  }

  forEach(
    callback: (value: T, value2: T, set: LitSetTerm<T>) => void,
    thisArg?: unknown
  ): void {
    for (const v of this) {
      callback.call(thisArg, v, v, this);
    }
  }

  [Symbol.iterator](): IterableIterator<T> {
    return this.values();
  }

  values(): IterableIterator<T> {
    return this.map.values();
  }
}

export class LitSetNamedGraph extends LitSetTerm<Quad_Graph> {}
export class LitSetSubject extends LitSetTerm<Quad_Subject> {}

export class LitSetNamedNode extends LitSetTerm<NamedNode> {}
export class LitSetNamedNodeOrBlankNode extends LitSetTerm<
  NamedNode | BlankNode
> {}

export class LitSetVocabTerm extends LitSetTerm<LitVocabTerm> {}
