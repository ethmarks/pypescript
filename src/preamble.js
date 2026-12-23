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
 * @description Stores a value in a store. The current implementation is
 * globally-scoped, but I plan to make it lexically-scoped eventually. It's a
 * curried binary function; the first argument is the key (`string`), and the
 * second is the value (`any`). It returns the value afterwards, so you can use
 * it in the middle of a pypeline if you want. For storing ordinary values, it's
 * usually more ergonomic to just pype into a valve, but the only way to
 * overwrite a valve which contains a tank is to use `store` directly.
 *
 * @example `5 |> ("num" |> store)` will store `5` in `$num`, which is
 * equivalent to `5 |> $num`.
 */
export const store = (frame) => (key) => (value) => {
  frame = __walkFrame(frame, key) ?? frame;
  frame.me[key] = value;
  return value;
};

/**
 * @type {(frame: Frame) => (key: string) => any}
 * @category Core
 * @description Retrieves a value from a store. Like with `store`, it's currently
 * globally-scoped but I intend to make it lexically-scoped eventually. It's a
 * unary function whose only argument is the key (`string`), and it returns the
 * value from that store. If the store is empty, it returns `undefined`. It
 * behaves identically to just pyping out of a valve, so the only reason to use
 * `read` directly is if you're using dynamically-named stores.
 * @example `"num" |> read |> print` will read the value of `$num` and print it,
 * which is equivalent to `$num |> print`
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
 * @description Pypes `undefined` into a tank and returns its output. Useful if
 * you have a tank which doesn't reference its `it` parameter, and you want to
 * execute it for its side-effects or for its output. It's a unary function
 * whose only argument is the tank (`(it: undefined) => any`) to execute.
 * @example `{5 |> that} |> exec |> print`
 */
export const exec = (tank) => tank(undefined);

/**
 * @type {(data: any) => void}
 * @category Core
 * @description Prints the input to the console. Just uses `console.log` behind
 * the scenes.
 */
export const print = (data) => console.log(data);

/**
 * @type {<T>(data: T) => T}
 * @category Core
 * @description Exactly the same as `print`, but it returns the original value,
 * so you can put it in the middle of a pypeline.
 */
export const peek = (data) => {
  console.log(data);
  return data;
};

/**
 * @type {(n: number) => (func: (...args: any[]) => any) => (a: any) => any}
 * @category Core
 *
 * @description Transforms a variadic function into a curried tank. Since it's
 * impossible to define, invoke, or express polyadic tanks in Pypescript, this
 * is exclusively for default JavaScript functions and external library
 * functions. It's a curried binary function; the first argument is the number
 * of arguments that the variadic function has (`number`), and the second
 * argument is the variadic function which you want to curry-ify.
 *
 * Note that by default, curryl preserves the argument order of the function,
 * which means that the first argument is the base and the second argument is
 * the exponent, which is the opposite of the data-last approach of most of
 * Pypescript builtins. If you want to make it data-last, you can use `curryr`
 * (curry right).
 *
 * Also note that the type signature is just an approximation, because these
 * kinds of functions are really tricky.
 *
 * @alias curry
 *
 * @example
 * ```
 * $customPow <| Math.pow |> (2 |> curryl)
 * 2 |> (5 |> $customPow) |> print
 * % 25
 * ```
 */
export const curryl = (n) => (func) => {
  return function curried(...args) {
    if (args.length >= n) return func(...args);
    return (nextArg) => curried(...args, nextArg);
  };
};

/**
 * @description Alias of curryl
 * @category Core
 */
export const curry = curryl;

/**
 * @type {(n: number) => (func: (...args: any[]) => any) => (a: any) => any}
 * @category Core
 *
 * @description Transforms a variadic function into a curried tank.
 * See curryl for a more detailed explanation.
 */
export const curryr = (n) => (func) => {
  return function curried(...args) {
    if (args.length >= n) return func(...args);
    return (nextArg) => curried(nextArg, ...args);
  };
};

/**
 * @type {<A,B,R>(func: (a: A) => (b: B) => R) => ((b: B) => (a: A) => R)}
 * @category Core
 *
 * @description Flips the order of the first two arguments of a curried tank.
 * This can be very helpful when partially applying curried tanks (e.g. to use
 * in a joint or pypeline).
 *
 * @example
 * ```
 * $nModTwelve <| 12 |> mod
 * $twelveModN <| 12 |> (mod |> flip)
 * 1 |> (12 |> range) |> ($nModTwelve |> map) |> print
 * % [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
 * 1 |> (12 |> range) |> ($twelveModN |> map) |> print
 * % [0, 0, 0, 0, 2, 0, 5, 4, 3, 2, 1]
 * ```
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

/**
 * @type {(x: number) => number}
 * @description Increments a number by 1. Equivalent to `1 |> add`.
 * @category Math
 */
export const increment = (x) => x + 1;

/**
 * @type {(x: number) => number}
 * @description Decrements a number by 1. Equivalent to `1 |> sub`.
 * @category Math
 */
export const decrement = (x) => x - 1;

/**
 * @type {(x: number) => number}
 * @description Rounds a number to the nearest integer using `Math.round`.
 * @category Math
 */
export const round = (x) => Math.round(x);

/**
 * @type {(x: number) => number}
 * @description Rounds a number down to the nearest integer using `Math.floor`.
 * @category Math
 */
export const floor = (x) => Math.floor(x);

/**
 * @type {(x: number) => number}
 * @description Rounds a number up to the nearest integer using `Math.ceil`.
 * @category Math
 */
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
