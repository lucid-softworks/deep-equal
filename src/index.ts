function enumerableKeys(value: object): PropertyKey[] {
  return Reflect.ownKeys(value).filter((key) =>
    Object.prototype.propertyIsEnumerable.call(value, key),
  );
}

/** Deeply compares JavaScript values with cycle protection. */
export function deepEqual(left: unknown, right: unknown): boolean {
  return compare(left, right, new WeakMap());
}

function compare(
  left: unknown,
  right: unknown,
  seen: WeakMap<object, object>,
): boolean {
  if (Object.is(left, right)) return true;
  if (
    left === null ||
    right === null ||
    typeof left !== "object" ||
    typeof right !== "object" ||
    Object.getPrototypeOf(left) !== Object.getPrototypeOf(right)
  ) {
    return false;
  }

  const previous = seen.get(left);
  if (previous) return previous === right;
  seen.set(left, right);

  if (left instanceof Date && right instanceof Date) {
    return Object.is(left.getTime(), right.getTime());
  }
  if (left instanceof RegExp && right instanceof RegExp) {
    return left.source === right.source && left.flags === right.flags;
  }
  if (ArrayBuffer.isView(left) && ArrayBuffer.isView(right)) {
    const leftBytes = new Uint8Array(
      left.buffer,
      left.byteOffset,
      left.byteLength,
    );
    const rightBytes = new Uint8Array(
      right.buffer,
      right.byteOffset,
      right.byteLength,
    );
    return (
      leftBytes.length === rightBytes.length &&
      leftBytes.every((value, index) => value === rightBytes[index])
    );
  }
  if (left instanceof Map && right instanceof Map) {
    return (
      left.size === right.size &&
      [...left].every(
        ([key, value]) =>
          right.has(key) && compare(value, right.get(key), seen),
      )
    );
  }
  if (left instanceof Set && right instanceof Set) {
    return (
      left.size === right.size && [...left].every((value) => right.has(value))
    );
  }

  const leftKeys = enumerableKeys(left);
  const rightKeys = enumerableKeys(right);
  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every(
      (key) =>
        Object.prototype.propertyIsEnumerable.call(right, key) &&
        compare(
          Reflect.get(left, key) as unknown,
          Reflect.get(right, key) as unknown,
          seen,
        ),
    )
  );
}
