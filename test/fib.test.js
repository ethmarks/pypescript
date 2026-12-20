import assert from "node:assert/strict";
import { describe, it, test } from "node:test";
import * as _ from "../src/preamble.js";

/**
$fib
<| (1 |> lte)
|> (
  { that
    <| (it |> (1 |> sub) |> $fib)
    |> ((it |> (2 |> sub) |> $fib) |> add)
  }
  |> (id |> branchWith)
)

% 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181
(0 |> (20 |> range))
|> ($fib >> stringify |> map)
|> (", " |> join)
|> print
*/

function transpiled() {
  _.__valve(
    "fib",
    _.branchWith(_.id)((it) => {
      return _.add(_.__valve("fib", _.sub(2)(it)))(
        _.__valve("fib", _.sub(1)(it)),
      );
    })(_.lte(1)),
  );

  // should be _.print() rather than return
  return (_.join(", ")(
    _.map(_.__joint(_.read("fib"), _.stringify))(_.range(20)(0)),
  ));
}

function translated() {
  function fib(it) {
    return (it <= 1)
      ? it
      : fib(it - 1) + fib(it - 2);
  }

  // should be console.log() rather than return
  return ([...Array(20).keys()]
    .map((n) => fib(n).toString())
    .join(", "));
}

const answer =
  "0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181";

test("Fibonacci", () => {
  assert.equal(transpiled(), answer);
  assert.equal(translated(), answer);
});
