import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as _ from "../src/preamble.js";

function someFunction() {}

describe("Control Flow", () => {
  it("id", () => {
    assert.equal(5, _.id(5));
    assert.equal("hi", _.id("hi"));
    assert.equal(someFunction, _.id(someFunction));
  });

  it("thunk", () => {
    assert.equal(5, _.thunk(5)());
    assert.equal("hi", _.thunk("hi")());
    assert.equal(someFunction, _.thunk(someFunction)());
  });

  it("cond", () => {
    assert.equal(10, _.cond(5)(10)(false));
    assert.equal(5, _.cond(5)(10)(true));
  });

  it("branch", () => {
    const obj = {};

    assert.equal(undefined, obj["test1"]);
    _.branch(() => (obj["test1"] = 5))(() => (obj["test1"] = 10))(true);
    assert.equal(5, obj["test1"]);

    assert.equal(undefined, obj["test2"]);
    _.branch(() => (obj["test2"] = 5))(() => (obj["test2"] = 10))(false);
    assert.equal(10, obj["test2"]);
  });

  it("branchWith", () => {
    let obj = {};

    // dprint-ignore
    const branchTest = _.branchWith((it) => (obj["left"] = it))((it) => (obj["right"] = it))((it) => it > 5);

    obj = {};
    assert.equal(undefined, obj["left"]);
    assert.equal(undefined, obj["right"]);
    branchTest(10);
    assert.equal(10, obj["left"]);
    assert.equal(undefined, obj["right"]);

    obj = {};
    assert.equal(undefined, obj["left"]);
    assert.equal(undefined, obj["right"]);
    branchTest(2);
    assert.equal(undefined, obj["left"]);
    assert.equal(2, obj["right"]);
  });

  it("when", () => {
    const obj = {};

    assert.equal(undefined, obj["test"]);
    _.when(() => (obj["test"] = 5))(false);
    assert.equal(undefined, obj["test"]);

    assert.equal(undefined, obj["test"]);
    _.when(() => (obj["test"] = 5))(true);
    assert.equal(5, obj["test"]);
  });

  it("repeat", () => {
    const empty = [];
    const full = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

    const list = [];

    assert.deepEqual(empty, list);
    _.repeat((it) => list.push(it))(10);
    assert.deepEqual(full, list);
  });
});
