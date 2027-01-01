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
  Quad_Object,
  Quad_Subject,
  Term,
} from '@rdfjs/types';

/**
 * A value-based Map implementation with keys based on RDF/JS Terms (as
 * opposed to the standard JavaScript Map which is only reference-based, and
 * therefore can't support equality tests of Terms using their inherent
 * '.equals()' method).
 *
 * It works by implementing all the standard Map methods, but using an
 * internal Map implementation keyed on 'string', for which we use the Term's
 * unique '.value' property as the canonical, stable identity (which it is!).
 */
export class LitMapTerm<K extends Term, V> {
  private readonly map = new Map<string, [K, V]>();

  constructor(entries?: Iterable<[K, V]>) {
    if (entries) {
      for (const [key, value] of entries) {
        this.set(key, value);
      }
    }
  }

  set(key: K, value: V): this {
    this.map.set(key.value, [key, value]);
    return this;
  }

  get(key: K): V | undefined {
    return this.map.get(key.value)?.[1];
  }

  getKnownToExist(key: K): V {
    const result = this.map.get(key.value)?.[1];
    if (result === undefined) {
      throw new Error(`LitMapTerm instance called for 'known to exist' with key [${key}], but no value found!`);
    }
    return result;
  }

  has(key: K): boolean {
    return this.map.has(key.value);
  }

  delete(key: K): boolean {
    return this.map.delete(key.value);
  }

  clear(): void {
    this.map.clear();
  }

  get size(): number {
    return this.map.size;
  }

  *keys(): IterableIterator<K> {
    for (const [key] of this.map.values()) {
      yield key;
    }
  }

  *values(): IterableIterator<V> {
    for (const [, value] of this.map.values()) {
      yield value;
    }
  }

  *entries(): IterableIterator<[K, V]> {
    for (const entry of this.map.values()) {
      yield entry;
    }
  }

  forEach(
    callback: (value: V, key: K, map: LitMapTerm<K, V>) => void,
    thisArg?: unknown
  ): void {
    for (const [key, value] of this.entries()) {
      callback.call(thisArg, value, key, this);
    }
  }

  [Symbol.iterator](): IterableIterator<[K, V]> {
    return this.entries();
  }
}

export class LitMapNamedNode<V> extends LitMapTerm<NamedNode, V> {}

export class LitMapNamedNodeOrBlankNode<V> extends LitMapTerm<
  NamedNode | BlankNode,
  V
> {}

export class LitMapNamedGraph<V> extends LitMapTerm<Quad_Graph | Quad_Subject, V> {}

export class LitMapSubject<V> extends LitMapTerm<Quad_Subject, V> {}

export class LitMapSubjectOrObject<V> extends LitMapTerm<Quad_Subject | Quad_Object, V> {}
