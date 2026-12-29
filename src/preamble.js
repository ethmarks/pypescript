//
// INTERNALS
//

export const __frame0 = { me: Object.create(null) };

/**
 * @typedef {{me: any, parent?: Frame }} Frame
 */
export const __makeFrame = (parent) => ({ me: Object.create(null), parent });

/** @type {(frame: Frame, key: string) => Frame | null} */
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
  // using shadow rather than store, since the frame was already walked
  return shadow(frame)(key)(val);
};

/** @type {<IT, IR, THAT>(f: (it: IT) => IR, g: (it: IR) => THAT) => (it: IT) => THAT} */
export const __joint = (f, g) => (it) => g(f(it));

//
// CORE STUFF
//

/**
 * @type {(frame: Frame) => (key: string) => any}
 * @category Core
 * @description Retrieves a value from a store.
 *
 * It will throw a "Tried to pype out of empty valve" error if it can't find a
 * store with the given key.
 *
 * There's not really a reason to use `read` explicitly unless you're using
 * dynamically-named stores; in almost all cases, it's better to pype out of a
 * valve. I mainly included it for symmetry with {@link store}, which _does_ have
 * uses.
 *
 * @example
 * ```pype
 * $num <| 5
 * "num" |> read |> print
 * % {@returns 5}
 * ```
 */
export const read = (frame) => (key) => {
  frame = __walkFrame(frame, key) ?? frame;
  if (!Object.hasOwn(frame.me, key)) {
    throw new Error(`Tried to pype out of empty valve '$${key}'`);
  }
  return frame.me[key];
};

/**
 * @type {(frame: Frame) => (key: string) => <T>(value: T) => T}
 * @category Core
 * @description Stores a value the same way that a valve does.
 *
 * Uses lexical scoping with mutation semantics, so it'll overwrite if the valve
 * already exists in an enclosing scope.
 *
 * For storing ordinary values, it's usually more ergonomic to just pype into a
 * valve, but the only way to overwrite a valve which contains a tank is to use
 * `store` directly.
 *
 * @example
 * ```pype
 * 5 |> ("num" |> store)
 * $num |> print
 * % {@returns 5}
 *
 * {
 *  10 |> $num
 *  10 |> $newvalve
 *
 *  $num |> print
 *  % {@returns 10}
 *  $newvalve |> print
 *  % {@returns 10}
 * } |> exec
 *
 * $num |> print
 * % {@returns 10}
 * % num was mutated inside the tank
 *
 * % $newvalve |> print
 * % ^^ will error because $newvalve was never defined outside the tank
 * ```
 */
export const store = (frame) => (key) => (value) => {
  frame = __walkFrame(frame, key) ?? frame;
  frame.me[key] = value;
  return value;
};

/**
 * @type {(frame: Frame) => (key: string) => <T>(value: T) => T}
 * @category Core
 * @description Stores a value using shadowing semantics, so it
 * will NOT overwrite if the valve already exists in an enclosing scopes.
 *
 * Uses lexical scoping with shadowing semantics, so it always uses the current
 * scope rather than walking up enclosing scopes. Note that you only need to use
 * `shadow` once per valve per scope, and after that pyping into valves will work
 * normally.
 *
 * @example
 * ```pype
 * $num <| 5
 *
 * {
 *  10 |> ("num" |> shadow)
 *  10 |> ("newvalve" |> shadow)
 *
 *  $num |> print
 *  % {@returns 10}
 *  $newvalve |> print
 *  % {@returns 10}
 *
 *  15 |> $num
 *  $num |> print
 *  % {@returns 15}
 * } |> exec
 *
 * $num |> print
 * % {@returns 5}
 * % num was merely shadowed inside the tank, so the outer num is unchanged
 *
 * % $newvalve |> print
 * % ^^ will error because newvalve was never defined outside the tank
 * ```
 */
export const shadow = (frame) => (key) => (value) => {
  frame.me[key] = value;
  return value;
};

/**
 * @type {<T>(tank: () => T) => T}
 * @category Core
 * @description Executes a tank without passing any arguments and returns its
 * output. Useful if you have a tank which doesn't reference its `it` parameter,
 * and you want to execute it for its side effects or for its output.
 *
 * @example
 * ```pype
 * {5 |> that} |> exec |> print
 * % {@returns 5}
 * ```
 */
export const exec = (tank) => tank();

/**
 * @type {<T>(data: T) => T}
 * @category Core
 * @description Prints a value out to the console or terminal depending on
 * where you're running it. Returns the value, so you can use it in the middle
 * of a pypeline.
 *
 * Just uses `console.log` behind the scenes.
 */
export const print = (data) => {
  console.log(data);
  return data;
};

/**
 * @type {<T>(tank: (it: T) => void) => (data: T) => T}
 * @category Core
 * @description Pypes the value into a procedure, then returns the original
 * value unchanged. Useful for applying arbitrary side effects in the middle of
 * a pypeline.
 *
 * @example
 * ```pype
 * $num <| 0
 *
 * 8
 * |> (5 |> mul)
 * |> ({it |> $num} |> tap)
 * |> (25 |> sub)
 * |> print
 * % {@returns 15}
 *
 * $num |> print
 * % {@returns 40}
 * ```
 */
export const tap = (tank) => (data) => {
  tank(data);
  return data;
};

/**
 * @type {<A,B,R>(func: (a: A, b: B) => R) => (b: B) => (a: A) => R}
 * @category Core
 * @description The curry builtins let you transform a variadic function into a
 * curried tank. Since it's impossible to define, invoke, or express polyadic
 * tanks in Pypescript, this is exclusively useful for default JavaScript
 * functions and external library functions.
 *
 * `curry` expects a binary function, and transforms it data-last, so the _last_
 * argument of the function is the _first_ thing that must be pyped in.
 *
 * Use {@link curry3} to curry ternary functions, use {@link curryl} to curry
 * arbitrary-arity functions, and use {@link curryf} to curry data-first
 * (preserving the original argument order)
 *
 * Equivalent to `2 |> curryl`.
 *
 * @example
 * ```pype
 * $customPow <| Math.pow |> curry
 * 5 |> (2 |> $customPow) |> print
 * % {@returns 25}
 * ```
 */
export const curry = (func) => (b) => (a) => func(a, b);

/**
 * @type {<A,B,C,R>(func: (a: A, b: B, c: C) => R) => (c: C) => (b: B) => (a: A) => R}
 * @category Core
 * @description `curry3` is similar to {@link curry}, but it expects a ternary
 * function instead of a binary one.
 *
 * Equivalent to `3 |> curryl`.
 *
 * @example
 * ```pype
 * $json <| JSON.stringify |> curry3
 * $fmt <| null |> (2 |> $json)
 * 5 |> nats |> $fmt |> print
 * % [
 * %   1,
 * %   2,
 * %   3,
 * %   4,
 * %   5
 * % ]
 * ```
 */
export const curry3 = (func) => (c) => (b) => (a) => func(a, b, c);

/**
 * @type {(n: number) => (func: (...args: any[]) => any) => (a: any) => any}
 * @category Core
 *
 * @description Data-last general form of {@link curry} and {@link curry3}
 * which allows for currying functions which have an arbitrary number of
 * arguments. Few default JavaScript functions take more than 3 arguments, so
 * this is mainly useful for external library functions.
 *
 * Also note that the type signature is just an approximation, because these
 * kinds of functions are really tricky.
 *
 * @example
 * ```pype
 * $customPow <| Math.pow |> (2 |> curryl)
 * 5 |> (2 |> $customPow) |> print
 * % {@returns 25}
 *
 * % super contrived function which can take 4 arguments
 * $dateRaw <| "(...args) => new Date(...args)" |> eval
 * $date <| $dateRaw |> (4 |> curryl)
 * % oct 29, 1969, 6:00 UTC: first message sent over ARPANET
 * $lo <| 1969 |> (9 |> (29 |> (6 |> $date)))
 * $lo |> print
 * % 1969-10-29T11:00:00.000Z
 * % idk the timezone might be different or something
 * ```
 */
export const curryl = (n) => (func) => {
  return function curried(...args) {
    if (args.length >= n) return func(...args);
    return (nextArg) => curried(nextArg, ...args);
  };
};

/**
 * @type {(n: number) => (func: (...args: any[]) => any) => (a: any) => any}
 * @category Core
 *
 * @description Data-first version of {@link curryl}.
 *
 * @example
 * ```pype
 * $customPow <| Math.pow |> (2 |> curryf)
 * 2 |> (5 |> $customPow) |> print
 * % {@returns 25}
 * ```
 */
export const curryf = (n) => (func) => {
  return function curried(...args) {
    if (args.length >= n) return func(...args);
    return (nextArg) => curried(...args, nextArg);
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
 * ```pype
 * $nModTwelve <| 12 |> mod
 * $twelveModN <| 12 |> (mod |> flip)
 * 12 |> nats |> ($nModTwelve |> map) |> print
 * % {@returns [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]}
 * 12 |> nats |> ($twelveModN |> map) |> print
 * % {@returns [0, 0, 0, 0, 2, 0, 5, 4, 3, 2, 1, 0]}
 * ```
 */
export const flip = (func) => {
  return (b) => (a) => func(a)(b);
};

//
// MATH STUFF
//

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

/**
 * @type {(b: number | string) => (a: number | string) => (number | string)}
 * @description Adds two values. Takes the addend `b` first and the augend `a`
 * second, then performs `a + b`. Works on both numbers and strings.
 *
 * See also {@link prefix} for the flipped version.
 * @category Math
 */
export const add = (b) => (a) => a + b;

/**
 * @type {(list: number[]) => number}
 * @category Math
 * @description Sums a list of numbers.
 *
 * Equivalent to `0 |> (add |> foldl)`
 */
export const sum = (list) => list.reduce((acc, num) => acc + num, 0);

/**
 * @type {(b: number) => (a: number) => number}
 * @description Subtracts two numbers. Takes the subtrahend `b` first and the
 * minuend `a` second, then performs `a - b`.
 * @category Math
 */
export const sub = (b) => (a) => a - b;

/**
 * @type {(b: number) => (a: number) => number}
 * @description Multiplies two numbers. Takes the multiplier `b` first and the
 * multiplicand `a` second, then performs `a * b`.
 * @category Math
 */
export const mul = (b) => (a) => a * b;

/**
 * @type {(list: number[]) => number}
 * @category Math
 * @description Finds the product of a list of numbers.
 *
 * Equivalent to `1 |> (mul |> foldl)`
 */
export const product = (list) => list.reduce((acc, num) => acc * num, 1);

/**
 * @type {(b: number) => (a: number) => number}
 * @description Divides two numbers. Takes the divisor `b` first and the
 * dividend `a` second, then performs `a / b`.
 * @category Math
 */
export const div = (b) => (a) => a / b;

/**
 * @type {(b: number) => (a: number) => number}
 * @description Divides two numbers and returns the remainder. Takes the
 * modulus `b` first and the dividend `a` second, then performs `a % b`.
 *
 * This argument order is useful for modular arithmetic, but if you're trying to
 * calculate the divisors/factors of a number, you may want to invert the
 * argument order using `mod |> flip`.
 * @category Math
 */
export const mod = (b) => (a) => a % b;

/**
 * @type {(b: number) => (a: number) => number}
 * @description Exponentiates two numbers. Takes the power `b` first and the
 * base `a` second, then performs `a ** b` (aka `a ^ b`).
 * @category Math
 */
export const pow = (b) => (a) => a ** b;

/**
 * @type {(b: number) => (a: number) => number}
 * @category Math
 * @description Root of two numbers. Takes the degree `b` first and the
 * radicand `a` second, then performs `a ** (1/b)` (aka `ᵇ√a`, btw look at my
 * fancy unicode math).
 *
 * If the degree is exactly 2, it uses the native `Math.sqrt` function. If the
 * degree is exactly 3, it uses the native `Math.cbrt` function. Otherwise, it
 * uses exponentiation by a reciprocal power.
 *
 * @example
 * ```pype
 * 16 |> (2 |> root) |> print
 * % {@returns 4}
 *
 * 2 |> (2 |> root) |> print
 * % {@returns 1.4142135623730951}
 *
 * 343 |> (3 |> root) |> print
 * % {@returns 7}
 *
 * 625 |> (4 |> root) |> print
 * % {@returns 5}
 *
 * 200 |> (1.7 |> root) |> print
 * % {@returns 22.57080539346032}
 * ```
 */
export const root = (b) => (a) =>
  b === 2
    ? Math.sqrt(a)
    : b === 3
    ? Math.cbrt(a)
    : a ** (1 / b);

/**
 * @type {(b: number | "nat") => (a: number) => number}
 * @category Math
 * @description Logarithm of two numbers. Takes base `b` first and argument
 * `a` second, then performs `log_b(a)`.
 *
 * There are a few special cases for the argument:
 *
 * * b = 10: uses `Math.log10`
 * * b = 2: uses `Math.log2`
 * * b = "nat": uses `Math.log` (aka natural logarithm)
 *
 * If the argument isn't one of those special cases, it uses the [change of base
 * formula](https://en.wikipedia.org/wiki/List_of_logarithmic_identities#Changing_the_base)
 * to express `log_b(a)` as `log(a) / log(b)`.
 *
 * @example
 *
 * ```pype
 * 100000 |> (10 |> log) |> print
 * % {@returns 5}
 *
 * 128 |> (2 |> log) |> print
 * % {@returns 7}
 *
 * 42 |> (3 |> log) |> print
 * % {@returns 3.40217350273288}
 *
 * 500 |> ("nat" |> log) |> print
 * % {@returns 6.214608098422191}
 *
 * euler |> exec |> ("nat" |> log) |> print
 * % {@returns 1}
 * ```
 */
export const log = (b) => (a) =>
  b === "nat"
    ? Math.log(a)
    : b === 10
    ? Math.log10(a)
    : b === 2
    ? Math.log2(a)
    : Math.log(a) / Math.log(b);

/**
 * @type {(x: number) => number}
 * @category Math
 * @description Trigonometric sine (in radians).
 */
export const sin = (x) => Math.sin(x);
/**
 * @type {(x: number) => number}
 * @category Math
 * @description Trigonometric cosine.
 */
export const cos = (x) => Math.cos(x);
/**
 * @type {(x: number) => number}
 * @category Math
 * @description Trigonometric tangent.
 */
export const tan = (x) => Math.tan(x);
/**
 * @type {(x: number) => number}
 * @category Math
 * @description Trigonometric inverse sine.
 */
export const asin = (x) => Math.asin(x);
/**
 * @type {(x: number) => number}
 * @category Math
 * @description Trigonometric inverse cosine.
 */
export const acos = (x) => Math.acos(x);
/**
 * @type {(x: number) => number}
 * @category Math
 * @description Trigonometric inverse tangent.
 */
export const atan = (x) => Math.atan(x);

/**
 * @type {() => number}
 * @category Math
 * @description Thunk of [Euler's number](https://en.wikipedia.org/wiki/E_(mathematical_constant)).
 * Approximately 2.718281828459045.
 */
export const euler = () => Math.E;

/**
 * @type {(x: number) => number}
 * @category Math
 * @description Exponentiation using Euler's number as base. See also {@link euler}.
 *
 * Equivalent to `euler |> exec |> pow`
 *
 * @example
 * Compound interest starting with $1000 at 4% interest over 20 years
 * ```pype
 * $start <| 1000
 * $rate <| 0.04
 * $years <| 20
 *
 * $years
 * |> ($rate |> mul)
 * |> exp
 * |> ($start |> mul)
 * |> print
 * % {@returns 2225.540928492468}
 * ```
 */
export const exp = (x) => Math.exp(x);

/**
 * @type {() => number}
 * @category Math
 * @description Thunk of [Pi](https://en.wikipedia.org/wiki/Pi). Approximately 3.141592653589793.
 *
 * @example
 * ```pype
 * $sphereVol
 * <| (3 |> pow)
 * >> (pi |> exec |> mul)
 * >> (4 |> mul)
 * >> (3 |> div)
 *
 * 5 |> $sphereVol |> print
 * % {@returns 523.5987755982989}
 * ```
 */
export const pi = () => Math.PI;

//
// LOGIC STUFF
//

/**
 * @type {(x: any) => boolean}
 * @category Logic
 * @description [Logical NOT](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_NOT).
 * Returns `true` for [falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy)
 * values and `false` for [truthy](https://developer.mozilla.org/en-US/docs/Glossary/Truthy)
 * values.
 *
 * Note that it will *gleefully* coerce non-boolean inputs in ways that you
 * probably won't expect. `""` is falsy, but `[]` is truthy. Go figure.
 * JavaScript go brrrrr.
 */
export const not = (x) => !x;

/**
 * @type {(b: any) => (a: any) => boolean}
 * @category Logic
 * @description Equal. Uses `===` (aka [strict equality](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality))
 * behind the scenes.
 *
 * @example
 * ```pype
 * 5 |> (5 |> eq) |> print
 * % {@returns true}
 *
 * 5 |> (4 |> eq) |> print
 * % {@returns false}
 *
 * $arr <| 5 |> nats
 * $arr |> ($arr |> eq) |> print
 * % {@returns true}
 *
 * $arr1 <| 5 |> nats
 * $arr2 <| 5 |> nats
 * $arr1 |> ($arr2 |> eq) |> print
 * % {@returns false}
 * ```
 */
export const eq = (b) => (a) => a === b;

/**
 * @type {(b: any) => (a: any) => boolean}
 * @category Logic
 * @description Not equal to. Uses `!==` (aka strict inequality) behind the
 * scenes.
 */
export const neq = (b) => (a) => a !== b;

/**
 * @type {(b: any) => (a: any) => boolean}
 * @category Logic
 * @description Greater than.
 */
export const gt = (b) => (a) => a > b;

/**
 * @type {(b: any) => (a: any) => boolean}
 * @category Logic
 * @description Greater than or equal to.
 */
export const gte = (b) => (a) => a >= b;

/**
 * @type {(b: any) => (a: any) => boolean}
 * @category Logic
 * @description Less than.
 */
export const lt = (b) => (a) => a < b;

/**
 * @type {(b: any) => (a: any) => boolean}
 * @category Logic
 * @description Less than or equal to.
 */
export const lte = (b) => (a) => a <= b;

/**
 * @type {<A,B>(b: B) => (a: A) => A | B}
 * @category Logic
 * @description Logical AND. If a is falsy, returns a, otherwise returns b. This
 * is logically equivalent to boolean AND for boolean arguments, but it can also
 * be used as a selector for non-boolean arguments.
 *
 * Note that it does NOT short-circuit like JavaScript AND, because PypeScript
 * is strictly evaluated. Use {@link andt} if you want that behavior.
 */
export const and = (b) => (a) => a && b;

/**
 * @type {<A,B>(b: B) => (a: A) => A | B}
 * @category Logic
 * @description Logical OR. If a is truthy, returns a, otherwise returns b. This
 * is logically equivalent to boolean OR for boolean arguments, but it can also
 * be used as a selector for non-boolean arguments.
 *
 * Note that it does NOT short-circuit like JavaScript OR, because PypeScript is
 * strictly evaluated. Use {@link ort} if you want that behavior.
 */
export const or = (b) => (a) => a || b;

/**
 * @type {<A,B>(b: () => B) => (a: A) => A | B}
 * @category Logic
 * @description Thunk logical AND. Similar to {@link and}, but `b` is
 * a thunk. If `a` is falsy, it is returned and _the `b` thunk is never
 * evaluated_. Otherwise, the value of the `b` thunk is returned. Useful if the
 * `b` thunk has side-effects or is computationally expensive.
 *
 * @example
 * ```pype
 * $num <| 5
 *
 * 0 |> ({10 |> $num |> that} |> andt) |> print
 * % {@returns 0}
 * $num |> print
 * % {@returns 5}
 * % num is unchanged because 0 is falsy
 *
 * 2 |> ({10 |> $num |> that} |> andt) |> print
 * % {@returns 10}
 * $num |> print
 * % {@returns 10}
 * % num is updated because 2 is truthy
 * ```
 */
export const andt = (b) => (a) => a && b();

/**
 * @type {<A,B>(b: () => B) => (a: A) => A | B}
 * @category Logic
 * @description Thunk logical OR. Similar to {@link or}, but `b` is
 * a thunk. If `a` is truthy, it is returned and _the `b` thunk is never
 * evaluated_. Otherwise, the value of the `b` thunk is returned. Useful if the
 * `b` thunk has side-effects or is computationally expensive.
 *
 * @example
 * ```pype
 * $num <| 5
 *
 * 2 |> ({10 |> $num |> that} |> ort) |> print
 * % {@returns 2}
 * $num |> print
 * % {@returns 5}
 * % num is unchanged because 2 is truthy
 *
 * 0 |> ({10 |> $num |> that} |> ort) |> print
 * % {@returns 10}
 * $num |> print
 * % {@returns 10}
 * % num is updated because 0 is falsy
 * ```
 */
export const ort = (b) => (a) => a || b();

//
// CONTROL FLOW STUFF
//

/**
 * @type {<T>(data: T) => T}
 * @category Control Flow
 * @description The identity function; immediately returns whatever is pyped
 * into it.
 *
 * Equivalent to `{it |> that}`.
 *
 * Useful for higher-order tanks which take tanks as arguments, such as
 * {@link branchWith}. Otherwise it's pretty much useless.
 *
 * @example
 * In this tank, unless the input satisfies `(3 |> mod) >> (0 |> eq)` (i.e.
 * it's divisible by 3), the tank returns it unchanged using `id`.
 * ```pype
 * $doubleEveryThirdNum
 * <| (3 |> mod) >> (0 |> eq)
 * |> (id |> (2 |> mul |> branchWith))
 *
 * 20
 * |> nats
 * |> ($doubleEveryThirdNum |> map)
 * |> print
 * % {@returns [1, 2, 6, 4, 5, 12, 7, 8, 18, 10, 11, 24, 13, 14, 30, 16, 17, 36, 19, 20]}
 * ```
 */
export const id = (data) => data;

/**
 * @type {<T>(data: T) => () => T}
 * @category Control Flow
 * @description Converts a value into a [thunk](https://en.wikipedia.org/wiki/Thunk):
 * a tank which doesn't reference its `it` and just returns the original value.
 *
 * Useful for higher-order tanks which take tanks as arguments, such as
 * {@link branchWith}.
 *
 * If you pair `thunk` with {@link exec} in a pypeline, they cancel out:
 * `5 |> thunk |> exec |> print`.
 */
export const thunk = (data) => () => data;

/**
 * @type {<T>(onTrue: T) => <F>(onFalse: F) => (bool: boolean) => T | F}
 * @category Control Flow
 * @description Condition; chooses between two values. Curried ternary function,
 * which takes onTrue (`any`), then onFalse (`any`), and finally bool
 * (`boolean`). If the condition is false, it returns the value of onFalse, and
 * if the condition is true, it returns the value of onTrue.
 *
 * @example
 * ```pype
 * $fn <| "nope" |> ("yes!" |> cond)
 *
 * true |> $fn |> print
 * % {@returns yes!}
 * false |> $fn |> print
 * % {@returns nope}
 * ```
 */
export const cond = (onTrue) => (onFalse) => (bool) => bool ? onTrue : onFalse;

/**
 * @type {<T>(onTrue: () => T) => <F>(onFalse: () => F) => (bool: boolean) => T | F}
 * @category Control Flow
 * @description Uses a value to choose between two thunks, executes the
 * chosen tank, and returns the result.
 * @example
 * ```pype
 * $score <| 10
 * $onTrue <| {$score |> increment |> $score} >> ("correct" |> thunk)
 * $onFalse <| {$score |> (3 |> sub) |> $score} >> ("wrong" |> thunk)
 * $check <| $onFalse |> ($onTrue |> branch)
 *
 * true |> $check |> print
 * % {@returns correct}
 * $score |> print
 * % {@returns 11]
 *
 * false |> $check |> print
 * % {@returns wrong}
 * $score |> print
 * % {@returns 8}
 * ```
 */
export const branch = (onTrue) => (onFalse) => (bool) =>
  bool ? onTrue() : onFalse();

/**
 * @type {<V,T,F>(onTrue: (it: V) => T) => (onFalse: (it: V) => F) => (predicate: (it: V) => boolean) => (val: V) => T | F}
 * @category Control Flow
 * @description Uses a value to choose between two tanks, then pypes the same
 * value into the chosen tank and returns the result.
 *
 * @example
 * ```pype
 * $printWin <| ("you won! score is: " |> prefix) >> print >> (true |> thunk)
 * $printLose <| ("you lost :( score is: " |> prefix) >> print >> (false |> thunk)
 * $check <| 30 |> gte
 * $endgame <| $check |> ($printLose |> ($printWin |> branchWith))
 *
 * 40 |> $endgame |> print
 * % {@returns you won! score is: 40}
 * % {@returns true}
 *
 * 20 |> $endgame |> print
 * % {@returns you lost :( score is: 20}
 * % {@returns false}
 * ```
 */
export const branchWith = (onTrue) => (onFalse) => (predicate) => (val) =>
  predicate(val) ? onTrue(val) : onFalse(val);

/**
 * @type {(tank: () => void) => (bool: boolean) => void}
 * @category Control Flow
 * @description Executes a thunk procedure when a condition is met.
 *
 * Only useful for side effects, since it doesn't return anything.
 *
 * @example
 * ```pype
 * $counter <| 0
 * $check <| { $counter |> increment |> $counter } |> when
 *
 * true |> $check
 * true |> $check
 * false |> $check
 * true |> $check
 * false |> $check
 *
 * $counter |> print
 * % {@returns 3}
 * ```
 */
export const when = (tank) => (bool) => {
  if (bool) tank();
};

/**
 * @type {(tank: (it: number) => void) => (count: number) => void}
 * @category Control Flow
 * @description Executes a tank repeatedly a specified number of times. Also passes the current index into the tank.
 *
 * Only really useful for side effects, since it doesn't return anything.
 *
 * Count must be a nonnegative integer, or it'll error.
 *
 * @example
 * ```pype
 * 5 |> (print |> repeat)
 * % {@returns 0}
 * % {@returns 1}
 * % {@returns 2}
 * % {@returns 3}
 * % {@returns 4}
 * ```
 */
export const repeat = (tank) => (count) => {
  if (!(Number.isInteger(count) && count >= 0)) {
    throw new Error(`repeat expects a nonnegative integer, but got: ${count}`);
  }
  for (let i = 0; i < count; i++) tank(i);
};

//
// LIST STUFF
//

/**
 * @type {() => []}
 * @category List
 * @description Thunk of an empty list.
 */
export const list = () => [];

/**
 * @type {<O,N>(tank: (it: O) => N) => (list: O[]) => N[]}
 * @category List
 * @description Passes each element of a list through a tank and returns a
 * list of the results.
 *
 * @example
 * ```pype
 * 20
 * |> nats
 * |> ((2 |> mul) |> map)
 * |> print
 * % {@returns [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40]}
 * ```
 */
export const map = (tank) => (list) => list.map((it) => tank(it));

/**
 * @type {<T>(predicate: (it: T) => boolean) => (list: T[]) => T[]}
 * @category List
 * @description Filters a list down to only the elements that pass the predicate.
 *
 * @example
 * ```pype
 * $divisorOf12 <| (12 |> (mod |> flip)) >> (0 |> eq)
 * 20
 * |> nats
 * |> ($divisorOf12 |> filter)
 * |> print
 * % {@returns [1, 2, 3, 4, 6, 12]}
 * ```
 */
export const filter = (predicate) => (list) =>
  list.filter((it) => predicate(it));

/**
 * @type {<T>(tank: (it: T) => (acc: T) => T) => (list: T[]) => T | void}
 * @category List
 * @description Left-associative [fold](https://en.wikipedia.org/wiki/Fold_(higher-order_function)).
 * Takes a binary tank where the first argument is the current value and the second is the accumulator.
 * Initializing the accumulator with the first element of the list, it
 * successively passes each remaining element of the list into the tank and uses
 * the result as the next accumulator. A common use is summing a list.
 *
 * If you need explicit control over the initial value, use {@link foldl}; and if you
 * need right-associativity, use {@link foldr}.
 *
 * Trivia: JavaScript calls this ["reduce"](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce)
 * because it reduces a list into a single value, but Haskell calls it
 * ["fold"](https://wiki.haskell.org/Fold) because it's like collapsing an
 * accordion or folding a piece of paper repeatedly. I think "fold" is just a
 * better name, so that's the one that I chose.
 *
 * @example
 * Summing the numbers from 1 to 20
 * ```pype
 * 20
 * |> nats
 * |> (add |> fold)
 * |> print
 * % 210
 * ```
 */
export const fold = (tank) => (list) => {
  if (list.length === 0) return undefined;
  return list.slice(1).reduce((acc, item) => tank(item)(acc), list[0]);
};

/**
 * @type {<V,A>(tank: (it: V) => (acc: A) => A) => (initial: A) => (list: V[]) => A}
 * @category List
 * @description Left-associative fold which lets you specify the initial value.
 *
 * @example
 * First few digits of [Champernowne's constant](https://en.wikipedia.org/wiki/Champernowne_constant)
 * ```pype
 * 20
 * |> nats
 * |> ("Champernowne's constant: 0." |> (stringify >> add |> foldl))
 * |> print
 * % {@returns Champernowne's constant: 0.1234567891011121314151617181920}
 * ```
 */
export const foldl = (tank) => (initial) => (list) =>
  list.reduce((acc, item) => tank(item)(acc), initial);

/**
 * @type {<V,A>(tank: (it: V) => (acc: A) => A) => (initial: A) => (list: V[]) => A}
 * @category List
 * @description Right-associative fold.
 *
 * {@link foldl} is more natural and the one that you probably want to use most of the
 * time, but there are definitely cases where foldr is useful.
 *
 * @example
 * The difference between {@link foldl} and {@link foldr}
 * ```pype
 * "abc" |> ("" |> split)
 * |> ("" |> (add |> foldl))
 * |> print
 * % {@returns abc}
 *
 * "abc" |> ("" |> split)
 * |> ("" |> (add |> foldr))
 * |> print
 * % {@returns cba}
 * ```
 */
export const foldr = (tank) => (initial) => (list) =>
  list.reduceRight((acc, item) => tank(item)(acc), initial);

/**
 * @type {<T>(procedure: (it: T) => void) => (list: T[]) => void}
 * @category List
 * @description Passes each element of a list into a procedure. Only useful for side
 * effects, since it doesn't return anything.
 *
 * @example
 * ```pype
 * 5
 * |> nats
 * |> (("num: " |> prefix) >> print |> each)
 * % {@returns num: 1}
 * % {@returns num: 2}
 * % {@returns num: 3}
 * % {@returns num: 4}
 * % {@returns num: 5}
 * ```
 */
export const each = (procedure) => (list) =>
  list.forEach((it) => procedure(it));

/**
 * @type {(idx: number) => <T>(list: T[]) => T}
 * @category List
 * @description Gets the element of a list at the specified index. 0-indexed.
 * @example
 * The 2nd index (third ordinal) of the numbers divisible by 7.
 * ```pype
 * 100
 * |> nats
 * |> ((7 |> mod) >> (0 |> eq) |> filter)
 * |> (2 |> index)
 * |> print
 * % {@returns 21}
 * ```
 */
export const index = (idx) => (list) => list[idx];

/**
 * @type {<T>(item: T) => (list: T[]) => T[]}
 * @category List
 * @description Appends an element to a list.
 *
 * Does NOT mutate the original list.
 *
 * @example
 * ```pype
 * 5 |> nats
 * |> (100 |> push)
 * |> print
 * % {@returns [1, 2, 3, 4, 5, 100]}
 * ```
 */
export const push = (item) => (list) => [...list, item];

/**
 * @type {<T>(item: T) => (list: T[]) => T[]}
 * @category List
 * @description Prepends an element to a list.
 *
 * Does NOT mutate the original list.
 *
 * The name comes from Haskell's [`cons`](https://hackage.haskell.org/package/reverse-list-0.3.0.0/docs/Data-List-Cons.html),
 * short for "construct".
 *
 * @example
 * ```pype
 * 5 |> nats
 * |> (100 |> cons)
 * |> print
 * % {@returns [100, 1, 2, 3, 4, 5]}
 * ```
 */
export const cons = (item) => (list) => [item, ...list];

/**
 * @type {(list: any[] | string) => number}
 * @category List
 * @description The length of a list or string.
 * @example
 * ```pype
 * "this string is sixty-six characters long, self-description go brrr"
 * |> length
 * |> print
 * % {@returns 66}
 *
 * $mylist <| 5 |> (10 |> range) |> print
 * % {@returns [5, 6, 7, 8, 9]}
 *
 * $mylist |> length |> print
 * % {@returns 5}
 * ```
 */
export const length = (list) => list.length;

/**
 * @type {(end: number) => (start: number) => number[]}
 * @category List
 * @description Generates a list of integers between the start and end numbers.
 *
 * Includes the start but NOT the end.
 *
 * If the arguments are non-integers, it'll error. If the start is greater than
 * or equal to the end, it'll return an empty list; if you need a descending
 * list, try generating it ascending and then pyping into {@link reverse}.
 *
 * @example
 * ```pype
 * 0 |> (5 |> range) |> print
 * % {@returns [0, 1, 2, 3, 4]}
 *
 * 5 |> (5 |> range) |> print
 * % {@returns []}
 *
 * 10 |> (5 |> range) |> print
 * % {@returns []}
 * ```
 */
export const range = (end) => (start) => {
  if (!(Number.isInteger(start) && Number.isInteger(end))) {
    throw new Error(
      `range expects integer arguments, but (start,end) was (${start},${end})`,
    );
  }
  return Array.from({ length: end - start }, (_, idx) => idx + start);
};

/**
 * @type {(count: number) => number[]}
 * @category List
 * @description Generates a list of natural numbers from 1 up to the specified
 * count.
 *
 * Count must be a nonnegative integer, or it'll error.
 *
 * @example
 * ```pype
 * 5 |> nats |> print
 * % {@returns [1, 2, 3, 4, 5]}
 * ```
 */
export const nats = (count) => {
  if (!(Number.isInteger(count) && count >= 0)) {
    throw new Error(`nats expects a nonnegative integer, but got: ${count}`);
  }
  return Array.from({ length: count }, (_, idx) => idx + 1);
};

/**
 * @type {<T>(list: T[]) => T[]}
 * @category List
 * @description Reverses a list.
 *
 * Does NOT mutate the original list.
 *
 * @example
 * ```pype
 * 5
 * |> nats
 * |> reverse
 * |> print
 * % {@returns [5, 4, 3, 2, 1]}
 * ```
 */
export const reverse = (list) => list.toReversed();

//
// STRING STUFF
//

/**
 * @type {(separator: string) => (str: string) => string[]}
 * @category String
 * @description Splits a string by a specified separator.
 * @example
 * ```pype
 * "abc hi 123 hi xyz"
 * |> (" hi " |> split)
 * |> print
 * % {@returns ['abc', '123', 'xyz']}
 * ```
 */
export const split = (separator) => (str) => str.split(separator);

/**
 * @type {(str: string) => string[]}
 * @category String
 * @description Splits a string into lines.
 *
 * Equivalent to `"\n" |> split`
 * @example
 * Yes I know this example is overly complicated and contrived
 * ```pype
 * $format
 * <| JSON.parse
 * >> (null |> (2 |> (JSON.stringify |> curry3)))
 *
 * "{ \"hi\": [1,2,3,4] }"
 * |> $format
 * |> lines
 * |> print
 * % [
 * % "{"          ,
 * % "  \"hi\": [",
 * % "    1,"     ,
 * % "    2,"     ,
 * % "    3,"     ,
 * % "    4"      ,
 * % "  ]"        ,
 * % "}"
 * % ]
 * ```
 */
export const lines = (str) => str.split("\n");

/**
 * @type {(str: string) => string[]}
 * @category String
 * @description Splits a string into words based on whitespace.
 *
 * Equivalent to `" " |> split` for simple strings with only single spaces, but
 * has different behavior for strings with double or more spaces.
 * @example
 * ```pype
 * "abc 123 xyz"
 * |> words
 * |> print
 * % {@returns ['abc', '123', 'xyz']}
 *
 * "  wasd   987  uvw "
 * |> words
 * |> print
 * % {@returns ['wasd', '987', 'uvw']}
 * ```
 */
export const words = (str) => {
  const ws = str.trim().split(/\s+/);
  if (ws.length === 1 && ws[0] == "") return [];
  return ws;
};

/**
 * @type {(str: string) => string[]}
 * @category String
 * @description Splits a string into characters.
 *
 * Equivalent to `"" |> split`
 * @example
 * ```pype
 * "abc 123 xyz"
 * |> chars
 * |> print
 * % {@returns ['a', 'b', 'c', ' ', '1', '2', '3', ' ', 'x', 'y', 'z']}
 * ```
 */
export const chars = (str) => str.split("");

/**
 * @type {(separator: string) => (list: string[]) => string}
 * @category String
 * @description Joins a list of strings by a separator.
 * @example
 * ```pype
 * 10
 * |> nats
 * |> (stringify |> map)
 * |> (", " |> join)
 * |> print
 * % {@returns 1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
 * ```
 */
export const join = (separator) => (list) => list.join(separator);

/**
 * @type {(b: number | string) => (a: number | string) => (number | string)}
 * @category String
 * @description Adds two values in the opposite direction as {@link add}. Takes
 * the augend `b` first and the addend `a` second, then performs `b + a`.
 *
 * Works on both numbers and strings, but there's zero reason to use it with
 * numbers because addition is commutative on numbers, and `add` is far more
 * idiomatic.
 *
 * Equivalent to `add |> flip`.
 *
 * @example
 * `add` vs `prefix`
 * ```pype
 * "foo" |> ("bar" |> add) |> print
 * % {@returns foobar}
 *
 * "foo" |> ("bar" |> prefix) |> print
 * % {@returns barfoo}
 * ```
 */
export const prefix = (b) => (a) => b + a;

/**
 * @type {(str: string) => string}
 * @category String
 * @description Removes leading and trailing whitespace and newlines.
 */
export const trim = (str) => str.trim();

/**
 * @type {(str: string) => string}
 * @category String
 * @description Replaces every lowercase character with its uppercase version.
 */
export const upper = (str) => str.toUpperCase();

/**
 * @type {(str: string) => string}
 * @category String
 * @description Replaces every uppercase character with its lowercase version.
 */
export const lower = (str) => str.toLowerCase();

/**
 * @type {(val: any) => string}
 * @category String
 * @description Converts a value to a string.
 *
 * Uses JavaScript's [`String()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)
 * constructor, so it doesn't throw on `undefined` or any other objects that
 * don't have a `.toString()` method.
 */
export const stringify = (val) => String(val);
