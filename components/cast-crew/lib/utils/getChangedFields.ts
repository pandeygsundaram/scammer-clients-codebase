// export function getChangedFields<T extends Record<string, any>>(
//   original: T,
//   updated: T,
// ): Partial<T> {
//   const diff: Partial<T> = {};

//   (Object.keys(updated) as (keyof T)[]).forEach((key) => {
//     const origVal = original?.[key];
//     const newVal = updated[key];

//     // Arrays
//     if (Array.isArray(newVal)) {
//       if (JSON.stringify(origVal) !== JSON.stringify(newVal)) {
//         diff[key] = newVal as T[keyof T]; // ✅ cast only here
//       }
//       return;
//     }

//     // Objects
//     if (typeof newVal === "object" && newVal !== null) {
//       const nestedDiff = getChangedFields(origVal || {}, newVal);
//       if (Object.keys(nestedDiff).length > 0) {
//         diff[key] = nestedDiff as T[keyof T]; // ✅ safe cast
//       }
//       return;
//     }

//     // Primitives
//     if (origVal !== newVal) {
//       diff[key] = newVal as T[keyof T]; // ✅ safe cast
//     }
//   });

//   return diff;
// }

type AnyRecord = Record<string, any>;

const isPlainObject = (val: any): val is AnyRecord =>
  Object.prototype.toString.call(val) === "[object Object]";

const isEqual = (a: any, b: any): boolean => {
  if (a === b) return true;

  // Handle Date
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  // Handle File (compare name + size + type)
  if (a instanceof File && b instanceof File) {
    return a.name === b.name && a.size === b.size && a.type === b.type;
  }

  // Handle arrays
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, i) => isEqual(v, b[i]));
  }

  // Handle objects
  if (isPlainObject(a) && isPlainObject(b)) {
    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);
    if (aKeys.length !== bKeys.length) return false;

    return aKeys.every((k) => isEqual(a[k], b[k]));
  }

  return false;
};

export function getChangedFields<T extends AnyRecord>(
  original: T,
  updated: T,
): Partial<T> {
  const diff: Partial<T> = {};

  (Object.keys(updated) as (keyof T)[]).forEach((key) => {
    const origVal = original?.[key];
    const newVal = updated[key];

    // Both are arrays
    if (Array.isArray(newVal) && Array.isArray(origVal)) {
      if (!isEqual(origVal, newVal)) {
        diff[key] = newVal as T[keyof T];
      }
      return;
    }

    // Both are plain objects
    if (isPlainObject(newVal) && isPlainObject(origVal)) {
      const nestedDiff = getChangedFields(origVal, newVal);
      if (Object.keys(nestedDiff).length > 0) {
        diff[key] = nestedDiff as T[keyof T];
      }
      return;
    }

    // One side missing or different primitive / special types
    if (!isEqual(origVal, newVal)) {
      diff[key] = newVal as T[keyof T];
    }
  });

  return diff;
}
