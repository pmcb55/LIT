/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import { DataFactory, NamedNode } from 'n3';
import { LitReservedSlotStack } from './LitReservedSlotStack';

describe('LIT reserved slots stack tests', () => {
  test('should set whatever reserved size we want', () => {
    const stack = new LitReservedSlotStack<string>(3);
    expect(stack.getReservedLimit()).toBe(3);
  });

  test('should set whatever reserved size we want', () => {
    const stack = new LitReservedSlotStack<string>(3);
    expect(stack.isStackEmpty()).toBeTruthy();

    stack.push('Hello');
    expect(stack.isStackEmpty()).toBeFalsy();

    stack.pop();
    expect(stack.isStackEmpty()).toBeTruthy();
  });

  test('should return used reserved slot count', () => {
    const stack = new LitReservedSlotStack<string>(5);
    expect(stack.getReservedUsedCount()).toBe(0);

    stack.setReserved(2, 'Hello');
    expect(stack.getReservedUsedCount()).toBe(1);

    stack.setReserved(3, 'World');
    stack.setReserved(4, 'How');
    stack.setReserved(1, 'areya');
    expect(stack.getReservedUsedCount()).toBe(4);
  });

  test('should protect reserved slot, but allow override count', () => {
    const stack = new LitReservedSlotStack<string>(5);

    stack.setReserved(2, 'Hello');
    expect(() => stack.setReserved(2, 'XYZ')).toThrow(` it's already set `);

    stack.setReserved(2, 'XYZ', true);
    expect(stack.getReservedByIndex(2)).toBe('XYZ');
  });

  test('should not allow empty stack', () => {
    const stack = new LitReservedSlotStack<string>(5);
    expect(stack.size()).toBe(0);

    expect(stack.root()).toBe(null);
    expect(() => stack.peekNonNull()).toThrow(
      "Integrity error - peeking at LIT stack returns 'null'",
    );

    stack.push('World!');
    expect(stack.peekNonNull()).toBe('World!');
    expect(stack.peek()).toBe('World!');
    expect(stack.size()).toBe(1);

    // Convert to array to invoke our iterator, which should not include any
    // reserved slots, plus however many values we've pushed (without popping)
    // so far.
    const asArray = Array.from(stack);
    expect(asArray.length).toBe(1);
    expect(asArray[0]).toBe('World!');

    expect(stack.pop()).toBe('World!');
    expect(stack.size()).toBe(0);
    expect(stack.pop()).toBe(null);

    stack.push('World!').push('again').push('and again');
    expect(stack.pop()).toBe('and again');
    expect(stack.pop()).toBe('again');
    expect(stack.pop()).toBe('World!');

    expect(stack.pop()).toBeNull();
  });

  test('should throw if attempts to set or get outside reserved slots', () => {
    const limit = 4;
    const stack = new LitReservedSlotStack<string>(limit);
    expect(() => stack.setReserved(limit + 3, 'XYZ')).toThrow(
      `so cannot set requested index [${limit + 3}]`,
    );
    expect(() => stack.setReserved(limit, 'XYZ')).toThrow(
      `so cannot set requested index [${limit}]`,
    );
    expect(() => stack.getReservedByIndex(limit)).toThrow(
      `so cannot return requested index [${limit}]`,
    );
  });

  test('should maintain reserved slots', () => {
    const limit = 4;
    const stack = new LitReservedSlotStack<string>(limit);
    expect(stack.size()).toBe(0);

    // Total size should include reserved slots too.
    expect(stack.getTotalSize()).toBe(limit);

    for (let i = 0; i < limit; i++) {
      expect(stack.getReservedByIndex(i)).toBeNull();
    }

    stack.setReserved(2, 'World!');
    // We haven't pushed anything yet, but still a distinct entry on our
    // stack.
    expect(stack.size()).toBe(1);
    expect(stack.getReservedByIndex(1)).toBeNull();
    expect(stack.getReservedByIndex(2)).toBe('World!');

    stack.push('Hello');
    expect(stack.size()).toBe(2);
    expect(stack.peek()).toBe('Hello');
  });

  test('should return empty slots if asking for unfiltered', () => {
    const limit = 4;
    const stack = new LitReservedSlotStack<string>(limit);

    for (let i = 0; i < limit; i++) {
      expect(stack.getUnfiltered(i)).toBeNull();
    }
    stack.push('Hello');
    expect(stack.getUnfiltered(limit)).toBe('Hello');
    expect(stack.getUnfiltered(limit + 1)).toBeUndefined();
  });

  test('should return known slots, and fail if misued', () => {
    const limit = 4;
    const stack = new LitReservedSlotStack<string>(limit);
    stack.setReserved(0, 'Hello');
    expect(stack.getKnownToExist(0)).toBe('Hello');

    expect(() => stack.getKnownToExist(limit)).toThrow(
      `imit size for this LIT stack is [${limit}]`,
    );
    expect(() => stack.getKnownToExist(1)).toThrow(
      `Known-to-exist index [1] of our LIT stack is 'null'`,
    );
  });

  test('should only consider pushed elements and not reserved slots', () => {
    const stack = new LitReservedSlotStack<string>(4);
    expect(() => stack.getKnownToExist(0)).toThrow(
      "Known-to-exist index [0] of our LIT stack is 'null'",
    );

    // First element should automatically appear as first and only element on
    // stack.
    stack.push('Hello');
    new Set(stack).forEach((element: string) => expect(element).toBe('Hello'));

    stack.push('World!');
    expect(new Set(stack).size).toBe(2);

    stack.push('World!');
    expect(new Set(stack).size).toBe(2);
  });

  test('should only consider pushed elements and not reserved slots', () => {
    const stack = new LitReservedSlotStack<string>(4);
    stack.setReserved(2, 'Hello');
    expect(stack.lookupReservedIndexByValue('Hello')).toBe(2);
    expect(stack.lookupReservedIndexByValue('Not there...')).toBeUndefined();
  });

  test('should only consider pushed elements and not reserved slots', () => {
    const stack = new LitReservedSlotStack<string>(4);
    expect(stack.nonNullAndDedupedItems().size).toBe(0);

    stack.push('world!');
    expect(stack.nonNullAndDedupedItems().size).toBe(1);
  });

  test('should return only pushed elements as an array', () => {
    const stack = new LitReservedSlotStack<string>(4);
    expect(stack.getPushedElementsAsArray().length).toBe(0);

    stack.push('world!');
    expect(stack.getPushedElementsAsArray().length).toBe(1);

    // Duplicates should be included.
    stack.push('world!');
    expect(stack.getPushedElementsAsArray().length).toBe(2);
  });

  test('should stringify elements', () => {
    const stackString = new LitReservedSlotStack<string>(4);
    expect(stackString.stringifyElement(null)).toBe('Not Set');
    expect(stackString.stringifyElement(stackString.getByIndex(0))).toBe(
      'Not Set',
    );

    const testString = 'Hello test!';
    stackString.setReserved(1, testString);
    expect(stackString.stringifyElement(stackString.getByIndex(1))).toBe(
      testString,
    );

    class TestClass {
      TestClass() {
        console.log(`Some constructor...`);
      }
    }
    const stackClass = new LitReservedSlotStack<TestClass>(4);
    stackClass.setReserved(2, new TestClass());
    expect(stackClass.stringifyElement(stackClass.getByIndex(2))).toBe(
      'Unknown Type',
    );

    const stackObject = new LitReservedSlotStack<object>(4);
    stackObject.setReserved(2, {});
    expect(stackObject.stringifyElement(stackObject.getByIndex(2))).toBe(
      'Unknown Type',
    );

    const stackNamedNode = new LitReservedSlotStack<NamedNode>(4);
    const testIriAsString = 'https://example.com/testIri';
    stackNamedNode.setReserved(3, DataFactory.namedNode(testIriAsString));
    expect(stackNamedNode.stringifyElement(stackNamedNode.getByIndex(3))).toBe(
      testIriAsString,
    );
  });
});
