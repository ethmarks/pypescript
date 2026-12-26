{-# LANGUAGE MultilineStrings #-}

module TestExamples where

fibExample :: String
fibExample =
  """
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
greetExample =
  """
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
euler21Example =
  """
  $divisorSum <| {
    $isDivisor <| ((it |> (mod |> flip)) >> (0 |> eq))
    $divisors <| 1 |> (it |> range) |> ($isDivisor |> filter)
    that <| $divisors |> sum
  }

  $isAmicable <| {
    $b <| it |> $divisorSum
    that <| (it |> ($b |> neq)) |> ((it |> ($b |> $divisorSum |> eq)) |> and)
  }

  10000
  |> nats
  |> ($isAmicable |> filter)
  |> sum
  |> print
  """

-- https://projecteuler.net/problem=15
euler15Example :: String
euler15Example =
  """
  $factorial <| nats >> product

  $choose <| {
    $k <| it
    that <| {
      $n <| it
      that
      <| ($n |> $factorial)
      |> ($n |> ($k |> sub) |> $factorial |> ($k |> $factorial |> mul) |> div)
    }
  }

  40 |> (20 |> $choose) |> print
  """

euler57Example :: String
euler57Example =
  """
  $count <| 0
  $n <| 1
  $d <| 2

  $log10 <| (10 |> log) >> floor

  $step <| {
    ({$count |> increment |> $count} |> when)
    <| $d |> ($n |> add) |> $log10
    |> ($d |> $log10 |> gt)

    $nextD <| $d |> (2 |> mul) |> ($n |> add)
    $n <| $d
    $d <| $nextD

    % cheekily scale by 1/10 to avoid JavaScript integer precision limit,
    % without affecting log_10
    ({$n |> (10 |> div) |> $n} >> {$d |> (10 |> div) |> $d} |> when)
    <| 10 |> (15 |> pow)
    |> ($d |> lt)
  }

  1000 |> ($step |> repeat)

  $count |> print
  % 153
  """
