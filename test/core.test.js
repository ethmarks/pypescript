import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as _ from "../src/preamble.js";

describe("Core", () => {
  it("store & read", () => {
    assert.throws(() => _.read("keyThatDoesntExist"));

    _.store("num")(5);
    assert.equal(5, _.read("num"));

    // testing passthrough
    assert.equal("hi", _.store("passthrough")("hi"));
  });

  it("exec", () => {
    assert.equal(5, _.exec((it) => 5));
  });

  const subThree = (a, b, c) => (a - b) - c;

  // print is too simple to need testing, and I don't wanna deal with making a
  // mock of console.log.
  // same with peek.

  it("curryL", () => {
    const subThreeCurriedL = _.curryl(3)(subThree);
    assert.equal(subThree(5, 2, 1), subThreeCurriedL(5)(2)(1));
  });

  it("curryR", () => {
    const subThreeCurriedR = _.curryr(3)(subThree);
    assert.equal(subThree(5, 2, 1), subThreeCurriedR(1)(2)(5));
  });

  it("curry", () => {
    const subThreeCurried = _.curry(3)(subThree);
    assert.equal(subThree(5, 2, 1), subThreeCurried(5)(2)(1));

    const functionWithDifferentlyTypedParams = (fn, num, str) =>
      fn(
        num.toString().split(""),
        str,
      );

    const fn = (arr) => arr.join("");
    const num = 55;
    const str = "1";

    const longFunctionNameCurried = _.curry(3)(
      functionWithDifferentlyTypedParams,
    );

    assert.equal(
      functionWithDifferentlyTypedParams(fn, num, str),
      longFunctionNameCurried(fn)(num)(str),
    );
  });
});
