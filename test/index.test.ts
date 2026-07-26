import { describe, expect, it } from "vitest";

import { deepEqual } from "../src/index.js";

describe("deepEqual", () => {
  it("compares primitives and nested enumerable properties", () => {
    const symbol = Symbol("value");
    expect(
      deepEqual({ a: [1, { [symbol]: "x" }] }, { a: [1, { [symbol]: "x" }] }),
    ).toBe(true);
    expect(deepEqual({ a: 1 }, { a: 2 })).toBe(false);
    expect(deepEqual(Number.NaN, Number.NaN)).toBe(true);
    expect(deepEqual(null, {})).toBe(false);
  });

  it("requires matching prototypes and keys", () => {
    expect(deepEqual(Object.create(null), {})).toBe(false);
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(deepEqual({ a: 1 }, { b: 1 })).toBe(false);
  });

  it("compares dates and regular expressions", () => {
    expect(deepEqual(new Date(1), new Date(1))).toBe(true);
    expect(deepEqual(new Date(1), new Date(2))).toBe(false);
    expect(deepEqual(/value/giu, /value/giu)).toBe(true);
    expect(deepEqual(/value/g, /value/i)).toBe(false);
  });

  it("compares typed array bytes", () => {
    expect(deepEqual(new Uint16Array([1, 2]), new Uint16Array([1, 2]))).toBe(
      true,
    );
    expect(deepEqual(new Uint16Array([1]), new Uint16Array([2]))).toBe(false);
    expect(deepEqual(new Uint8Array([1]), new Uint8Array([1, 2]))).toBe(false);
  });

  it("compares maps by keys and deep values and sets by membership", () => {
    const key = {};
    expect(
      deepEqual(new Map([[key, { a: 1 }]]), new Map([[key, { a: 1 }]])),
    ).toBe(true);
    expect(deepEqual(new Map([[key, 1]]), new Map())).toBe(false);
    expect(deepEqual(new Map([[key, 1]]), new Map([[{}, 1]]))).toBe(false);
    expect(deepEqual(new Set([key]), new Set([key]))).toBe(true);
    expect(deepEqual(new Set([key]), new Set([{}]))).toBe(false);
  });

  it("handles equivalent and different cycles", () => {
    const left: { self?: unknown } = {};
    const right: { self?: unknown } = {};
    left.self = left;
    right.self = right;
    expect(deepEqual(left, right)).toBe(true);
    expect(
      deepEqual({ first: left, second: left }, { first: right, second: {} }),
    ).toBe(false);
  });
});
