import assert from "node:assert/strict";
import { test } from "node:test";
import * as _ from "../src/preamble.js";

/**
$greet <| {
  $number <| it
  that <| {
    $name <| it


    ["Hi ", $name, "! Your number is ", $number]
    |> ("" |> (add |> fold))
    |> that
  }
}

% Hi Ethan! Your number is 42
"Ethan" |> (42 |> $greet) |> print
*/

function transpiled() {
  _.__valve("greet", (it) => {
    _.__valve("number", it);
    return (it) => {
      _.__valve("name", it);

      return _.fold(_.add)("")([
        "Hi ",
        _.read("name"),
        "! Your number is ",
        _.read("number"),
      ]);
    };
  });

  // should be _.print() instead of return
  return (_.__valve("greet", 42)("Ethan"));
}

const answer = "Hi Ethan! Your number is 42";

test("Greeting", () => {
  assert.equal(transpiled(), answer);
});
