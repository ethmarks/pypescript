// This is the code that'll be injected into the compiler output. It has all the
// builtins and internals.

//
// INTERNALS
//

export const __frame0 = { me: Object.create(null) };

/**
 * @typedef {{me: any, parent?: Frame }} Frame
 */
export const __makeFrame = (parent) => ({ me: Object.create(null), parent });

/** @type {(frame: Frame, key: string) => Frame} */
const __walkFrame = (frame, key) => {
  while (frame) {
    if (Object.hasOwn(frame.me, key)) return frame;
    frame = frame.parent;
  }
  return null;
};

/**
 * This is an internal function, so it's fine if it's polyadic
 *
 * @type {(frame: Frame, key: string, val: any) => any}
 */
export const __valve = (frame, key, val) => {
  frame = __walkFrame(frame, key) ?? frame;
  if (Object.hasOwn(frame.me, key) && typeof frame.me[key] === "function") {
    return frame.me[key](val);
  }
  return store(frame)(key)(val);
};

/** @type {<IT, IR, THAT>(f: (it: IT) => IR, g: (it: IR) => THAT) => (it: IT) => THAT} */
export const __joint = (f, g) => (it) => g(f(it));

//
// CORE STUFF
//

/**
 * @type {(frame: Frame) => (key: string) => <T>(value: T) => T}
 * @category Core
 */
export const store = (frame) => (key) => (value) => {
  frame = __walkFrame(frame, key) ?? frame;
  frame.me[key] = value;
  return value;
};

/**
 * @type {(frame: Frame) => (key: string) => any}
 * @category Core
 */
export const read = (frame) => (key) => {
  frame = __walkFrame(frame, key) ?? frame;
  if (!Object.hasOwn(frame.me, key)) {
    throw new Error(`Tried to pype out of empty valve '$${key}'`);
  }
  return frame.me[key];
};

/**
 * @type {<T>(tank: (it: undefined) => T) => T}
 * @category Core
 */
export const exec = (tank) => tank(undefined);

/** @type {(data: any) => void} */
export const print = (data) => console.log(data);

/** @type {<T>(data: T) => T} */
export const peek = (data) => {
  console.log(data);
  return data;
};

/**
 * Adding a correct type to this would be really really complicated and I have
 * no idea how to do it lol, so this type is just an approximation. I'll give a
 * usage example instead.
 *
 * @typedef {(n: number) => (func: (...args: any[]) => any) => (a: any) => any} CurryBuiltin
 * @type {CurryBuiltin}
 *
 * @example
 *
 * 	const subThree = (a, b, c) => (a - b) - c;
 * 	const subThreeCurriedL = curryl(3)(subThree);
 * 	console.log(subThree(5,2,1) === subThreeCurriedL(5)(2)(1)); // true
 */
export const curryl = (n) => (func) => {
  return function curried(...args) {
    if (args.length >= n) return func(...args);
    return (nextArg) => curried(...args, nextArg);
  };
};

/**
 * Adding a correct type to this would be really really complicated and I have
 * no idea how to do it lol, so this type is just an approximation. I'll give a
 * usage example instead.
 *
 * @type {CurryBuiltin}
 *
 * @example
 *
 *  const subThree = (a, b, c) => (a - b) - c;
 *  const subThreeCurriedR = curryr(3)(subThree);
 *  console.log(subThree(5,2,1) === subThreeCurriedR(1)(2)(5)); // true
 */
export const curryr = (n) => (func) => {
  return function curried(...args) {
    if (args.length >= n) return func(...args);
    return (nextArg) => curried(nextArg, ...args);
  };
};

/**
 * Adding a correct type to this would be really really complicated and I have
 * no idea how to do it lol, so this type is just an approximation. I'll give a
 * usage example instead.
 *
 * @type {CurryBuiltin}
 *
 * @example
 *
 *  const subThree = (a, b, c) => (a - b) - c;
 *  const subThreeCurried = curry(3)(subThree);
 *  console.log(subThree(5,2,1) === subThreeCurried(5)(2)(1)); // true
 */
export const curry = curryl;

/**
 * Flips the argument order of a binary function.
 *
 * @type {<A,B,R>(func: (a: A) => (b: B) => R) => ((b: B) => (a: A) => R)}
 */
export const flip = (func) => {
  return (b) => (a) => func(a)(b);
};

//
// MATH STUFF
//

/**
 * @typedef {() => number} NullaryNum
 * @typedef {(x: number) => number} UnaryNum
 * @typedef {(a: number) => (b: number) => number} BinaryNum
 */

/** @type {UnaryNum} */
export const increment = (x) => x + 1;

/** @type {UnaryNum} */
export const decrement = (x) => x - 1;

/** @type {UnaryNum} */
export const round = (x) => Math.round(x);
/** @type {UnaryNum} */
export const floor = (x) => Math.floor(x);
/** @type {UnaryNum} */
export const ceil = (x) => Math.ceil(x);

/** @type {UnaryNum} */
export const sin = (x) => Math.sin(x);
/** @type {UnaryNum} */
export const cos = (x) => Math.cos(x);
/** @type {UnaryNum} */
export const tan = (x) => Math.tan(x);
/** @type {UnaryNum} */
export const asin = (x) => Math.asin(x);
/** @type {UnaryNum} */
export const acos = (x) => Math.acos(x);
/** @type {UnaryNum} */
export const atan = (x) => Math.atan(x);

/**
 * Add gets a special type because it can do strings too
 *
 * @type {(b: number | string) => (a: number | string) => (number | string)}
 */
export const add = (b) => (a) => a + b;

/** @type {BinaryNum} */
export const sub = (b) => (a) => a - b;

/** @type {BinaryNum} */
export const mul = (b) => (a) => a * b;

/** @type {BinaryNum} */
export const div = (b) => (a) => a / b;

/** @type {BinaryNum} */
export const mod = (b) => (a) => a % b;

/** @type {BinaryNum} */
export const pow = (b) => (a) => a ** b;

/** @type {BinaryNum} */
export const root = (b) => (a) => b === 2 ? Math.sqrt(a) : a ** (1 / b);

/** @type {(a: number) => (b: number | "nat") => number} */
export const log = (b) => (a) =>
  b === "nat"
    ? Math.log(a)
    : b === 10
    ? Math.log10(a)
    : b === 2
    ? Math.log2(a)
    : Math.log(a) / Math.log(b);

/** @type {NullaryNum} */
export const euler = () => Math.E;

/** @type {NullaryNum} */
export const pi = () => Math.PI;

//
// LOGIC STUFF
//

/**
 * @typedef {(x: boolean) => boolean} UnaryBool
 * @typedef {(a: boolean) => (b: boolean) => boolean} BinaryBool
 * @typedef {(a: any) => (b: any) => boolean} BinaryAny
 */

/** @type {UnaryBool} */
export const not = (x) => !x;

/** @type {BinaryAny} */
export const eq = (b) => (a) => a === b;

/** @type {BinaryAny} */
export const neq = (b) => (a) => a !== b;

/** @type {BinaryBool} */
export const gt = (b) => (a) => a > b;

/** @type {BinaryBool} */
export const gte = (b) => (a) => a >= b;

/** @type {BinaryBool} */
export const lt = (b) => (a) => a < b;

/** @type {BinaryBool} */
export const lte = (b) => (a) => a <= b;

/** @type {BinaryBool} */
export const and = (b) => (a) => a && b;

/** @type {BinaryBool} */
export const or = (b) => (a) => a || b;

//
// CONTROL FLOW STUFF
//

/** @type {<T>(data: T) => T} */
export const id = (data) => data;

/** @type {<T>(data: T) => (it: undefined) => T} */
export const thunk = (data) => (it) => data;

/** @type {<T>(onTrue: T) => <F>(onFalse: F) => (bool: boolean) => T | F} */
export const cond = (onTrue) => (onFalse) => (bool) => bool ? onTrue : onFalse;

/** @type {<T>(onTrue: (it: undefined) => T) => <F>(onFalse: (it: undefined) => F) => (bool: boolean) => T | F} */
export const branch = (onTrue) => (onFalse) => (bool) =>
  bool ? onTrue(undefined) : onFalse(undefined);

/** @type {<V,T,F>(onTrue: (it: V) => T) => (onFalse: (it: V) => F) => (predicate: (it: V) => boolean) => (val: V) => T | F} */
export const branchWith = (onTrue) => (onFalse) => (predicate) => (val) =>
  predicate(val) ? onTrue(val) : onFalse(val);

/** @type {(tank: (it: undefined) => undefined) => (bool: boolean) => void} */
export const when = (tank) => (bool) => {
  if (bool) tank(undefined);
};

/** @type {(tank: (it: number) => undefined) => (count: number) => undefined} */
export const repeat = (tank) => (count) => {
  for (let i = 0; i < count; i++) tank(i);
};

//
// LIST STUFF
//

/** @type {<O,N>(tank: (it: O) => N) => (list: O[]) => N[]} */
export const map = (tank) => (list) => list.map(tank);

/** @type {<T>(tank: (it: T) => boolean) => (list: T[]) => T[]} */
export const filter = (tank) => (list) => list.filter(tank);

/** @type {<V,A>(tank: (it: V) => (acc: A) => A) => (initial: A) => (list: V[]) => A} */
export const foldl = (tank) => (initial) => (list) =>
  list.reduce((acc, item) => tank(item)(acc), initial);

/** @type {<V,A>(tank: (it: V) => (acc: A) => A) => (initial: A) => (list: V[]) => A} */
export const foldr = (tank) => (initial) => (list) =>
  list.reduceRight((acc, item) => tank(item)(acc), initial);

// nice little alias
export const fold = foldl;

/** @type {<T>(tank: (it: T) => undefined) => (list: T[]) => undefined} */
export const each = (tank) => (list) => list.forEach(tank);

/** @type {(index: number) => <T>(list: T[]) => T} */
export const get = (index) => (list) => list[index];

/** @type {<T>(item: T) => (list: T[]) => T[]} */
export const push = (item) => (list) => [...list, item];

/** @type {(list: any[] | string) => number} */
export const length = (list) => list.length;

/** @type {(end: number) => (start: number) => number[]} */
export const range = (end) => (start) =>
  Array.from({ length: end - start }).map((_, index) => index + start);

//
// STRING STUFF
//

/**
 * @type {(separator: string) => (str: string) => string[]}
 * @category String
 */
export const split = (separator) => (str) => str.split(separator);

/**
 * @type {(separator: string) => (list: string[]) => string}
 * @category String
 */
export const join = (separator) => (list) => list.join(separator);

/**
 * @type {(str: string) => string}
 * @category String
 */
export const trim = (str) => str.trim();

/**
 * @type {(str: string) => string}
 * @category String
 */
export const upper = (str) => str.toUpperCase();

/**
 * @type {(val: any) => string}
 * @category String
 */
export const stringify = (val) => val.toString();
