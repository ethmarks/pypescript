{-# LANGUAGE MultilineStrings #-}

module TestExamples where

fibExample :: String
fibExample = """
$fib
<| (1 |> lte)
|> (
  { that
  <| (it |> (1 |> sub) |> $fib)
  |> ((it |> (2 |> sub) |> $fib) |> add)
  }
  |> (id |> branchWith)
)

(0 |> (20 |> range))
|> ($fib >> stringify |> map)
|> (", " |> join)
|> print
"""

greetExample :: String
greetExample = """
$greet <| {
  $number <| it
  that <| {
  $name <| it

  that <| "Hi "
  |> ($name |> add)
  |> ("! Your number is " |> add)
  |> ($number |> add)
  }
}

"Ethan" |> (42 |> $greet) |> print
"""


-- https://projecteuler.net/problem=21
euler21Example :: String
euler21Example = """
$divisorSum <| {
  $n <| it
  $isDivisor <| { $n |> (it |> mod) |> (0 |> eq) |> that }
  $divisors <| 1 |> (it |> range) |> ($isDivisor |> filter)
  that <| $divisors |> (0 |> (add |> foldl))
}

$isAmicable <| {
  $b <| it |> $divisorSum
  that <| (it |> ($b |> neq)) |> ((it |> ($b |> $divisorSum |> eq)) |> and)
}

1 |> (10000 |> range)
|> ($isAmicable |> filter)
|> (0 |> (add |> foldl))
|> print
"""
