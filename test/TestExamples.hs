module TestExamples (fibExample) where

fibExample :: String
fibExample =
  unlines
    [ "$fib",
      "<| (1 |> lte)",
      "|> (",
      "  { that",
      "  <| (it |> (1 |> sub) |> $fib)",
      "  |> ((it |> (2 |> sub) |> $fib) |> add)",
      "  }",
      "  |> (id |> branchWith)",
      ")",
      "(0 |> (20 |> range))",
      "|> ($fib >> stringify |> map)",
      "|> (`, ` |> join)",
      "|> print"
    ]
