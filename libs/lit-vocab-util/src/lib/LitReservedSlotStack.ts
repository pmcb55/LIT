/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import { NamedNode } from '@rdfjs/types';

/**
 * Implements a stack of generic items that will always have at least one
 * value (so it's safe to keep popping the stack, as it'll just keep returning
 * that first item over and over), but that also implements a fixed-size
 * reserved set of slots (each of which, except the first 'root' slot, can be
 * 'null').
 *
 * The basic concept here is that we maintain a fixed set of slots (the size
 * of that fixed set being configurable at construction time) for things we
 * believe to be 'set', or 'fixed in place' (e.g., a LIT Dataset internally
 * having a fixed root Metadata DatasetCore instance, but also having a fixed
 * 'Application Data' instance, and perhaps a fixed 'SHACL Shapes' instance,
 * and perhaps a fixed PROV-O DatasetCore instance, etc.), but also an
 * infinite stack of push-able and pop-able instances on top of those fixed,
 * reserved slots (and currently none of these push-able instances can be
 * 'null')).
 */
export class LitReservedSlotStack<T> implements Iterable<T | null> {
  protected items: (T | null)[];
  protected readonly reservedLimit: number;

  /**
   * Constructor.
   *
   * @param reservedLimit (optional) the number of reserved slots
   */
  constructor(reservedLimit: number) {
    this.items = [];
    this.reservedLimit = reservedLimit;

    // Fill all the other reserved slots with 'null'.
    for (let i = 0; i < this.reservedLimit; i++) {
      this.items.push(null);
    }
  }

  /**
   * Checks if we have anything pushed on our stack.
   *
   * @returns true if stack has no pushed items, else false
   */
  isStackEmpty(): boolean {
    return this.items.length === this.reservedLimit;
  }

  getReservedLimit(): number {
    return this.reservedLimit;
  }

  getReservedUsedCount(): number {
    let result = 0;
    for (let i = 0; i < this.reservedLimit; i++) {
      if (this.items[i] !== null) {
        result++;
      }
    }

    return result;
  }

  /**
   * Returns an array of just the pushed elements (so could be an empty array).
   *
   * Note: Although reserved slots can be 'null', no pushed elements can be,
   * so we'll always return an array of non-null elements.
   *
   * @returns array of pushed elements (if any)
   */
  getPushedElementsAsArray(): T[] {
    return this.items.slice(this.reservedLimit) as T[];
  }

  getTotalSize(): number {
    return this.items.length;
  }

  root(): T {
    return this.items[0] as T;
  }

  setReserved(
    index: number,
    element: T | null,
    overrideProtection = false,
  ): this {
    if (index >= this.reservedLimit) {
      throw new Error(
        `Reserved limit size for this LIT stack is [${this.reservedLimit}], so cannot set requested index [${index}].`,
      );
    }

    if (!overrideProtection && this.items[index] !== null) {
      throw new Error(
        `Can't set reserved focus slot [${index}] with value [${this.stringifyElement(element)}], as it's already set (as [${this.stringifyElement(this.items[index])}]), and we don't allow overwriting reserved slots.`,
      );
    }

    this.items[index] = element;
    return this;
  }

  getUnfiltered(index: number): T | null | undefined {
    if (index >= this.items.length) {
      return undefined;
    }

    return this.items[index];
  }

  getKnownToExist(index: number): T {
    if (index >= this.reservedLimit) {
      throw new Error(
        `Reserved limit size for this LIT stack is [${this.reservedLimit}], so cannot return requested index [${index}].`,
      );
    }

    const result = this.items[index];
    if (result === null) {
      throw new Error(
        `Known-to-exist index [${index}] of our LIT stack is 'null'. This indicates an integrity error (i.e., a developer mistake), and needs to be fixed by the application developer.`,
      );
    }

    return result;
  }

  getByIndex(index: number): T | null {
    return this.items[index];
  }

  getReservedByIndex(index: number): T | null {
    if (index >= this.reservedLimit) {
      throw new Error(
        `Reserved limit size for this LIT stack is [${this.reservedLimit}], so cannot return requested index [${index}].`,
      );
    }

    return this.getByIndex(index);
  }

  lookupReservedIndexByValue(value: T): number | undefined {
    for (let i = 0; i < this.reservedLimit; i++) {
      if (this.items[i] === value) {
        return i;
      }
    }

    return undefined;
  }

  push(element: T): this {
    this.items.push(element);
    return this;
  }

  pop(): T | null {
    if (this.items.length === this.reservedLimit) {
      return null;
    }

    // The check above already guarantees that we can never actually exhaust
    // our array of elements (i.e., '.pop()' returning 'undefined'), so this
    // cast is safe.
    return this.items.pop() as T;
  }

  peek(): T | null {
    const result = this.items[this.items.length - 1];
    return result;
  }

  peekNonNull(): T {
    const result = this.peek();
    if (result === null) {
      throw new Error(
        `Integrity error - peeking at LIT stack returns 'null', which should only happen if attempting to manipulate an uninitialized LIT Dataset (e.g., one deliberately created 'completely empty' and with no Metadata).`,
      );
    }
    return result;
  }

  /**
   * Returns a Set of items that collapses any duplicate entries and doesn't
   * include any null entries from our current stack.
   *
   * @returns the Set of de-duplicated and non-null items currently on our stack
   */
  nonNullAndDedupedItems(): Set<T> {
    return new Set(this.items.filter((item) => item !== null)) as Set<T>;
  }

  /**
   * Returns the number of unique elements in our stack (since we fully
   * support elements being pushed multiple times onto the stack - but they
   * should only be counted once), but DOES NOT count unused reserved slots.
   *
   * @returns number of non-null and unique values on our stack
   */
  size(): number {
    return this.nonNullAndDedupedItems().size;
  }

  /**
   * Iterate over our stack elements, but remove any 'null' elements and any
   * duplicates.
   *
   * @returns an iterator over the non-null, de-duplicated stack elements
   */
  [Symbol.iterator](): Iterator<T> {
    return this.nonNullAndDedupedItems()[Symbol.iterator]() as Iterator<T>;
  }

  /**
   * Attempts to return the string value for the specified element, even
   * though that element is generic, and all type information is lost at
   * runtime.
   *
   * @param element the element to attempt to stringify
   * @returns the string value of the element, or 'Not Set', or 'Unknown Type'
   */
  stringifyElement(element: T | null): string {
    if (!element) {
      return 'Not Set';
    }

    if (typeof element === 'string') {
      return element;
    }

    if (element.constructor.name === 'NamedNode') {
      return (element as unknown as NamedNode).value;
    }

    return 'Unknown Type';
  }
}
