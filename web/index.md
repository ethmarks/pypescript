---
extra_head: |-
  <link rel="stylesheet" href="/assets/home.css" inline />
hide_menu: false
---

# PypeScript

<div id="title" aria-hidden="true">
  <span id="title-pype">|>ype </span>
  <span id="title-script">Script</span>
</div>

> PypeScript is a silly little concatenative language that transpiles to
> JavaScript

I made PypeScript because I'm not patient enough to wait on the
[JavaScript pipe operator proposal](https://github.com/tc39/proposal-pipeline-operator),
and I really like
[Haskell's partial application](https://wiki.haskell.org/index.php?title=Partial_application).
That pretty much sums up PypeScript, really.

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

PypeScript isn't a joke language, but it isn't a serious language either. The
syntax is intended to be ergonomic, though whether it succeeds at that is, uh,
questionable. I think that it's best for things like
[Advent of Code](https://adventofcode.com/) or
[Project Euler](https://projecteuler.net/), but it can do anything that
JavaScript can do, so you can use it to make anything you want!
