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
