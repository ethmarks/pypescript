# PypeScript

PypeScript is a silly little pipeline language that transpiles to JavaScript

```pype
$factorial <| nats >> product

$choose <| {
  $k <| it
  that <| {
    $denominator
    <| it
    |> ($k |> sub) 
    |> $factorial 
    |> ($k |> $factorial |> mul) 

    it 
    |> $factorial
    |> ($denominator |> div)
    |> that
  }
}

52 |> (5 |> $choose) |> print
% 2598960
```

See the [PypeScript docs](https://pypescript.ethmarks.com/) for more info.
