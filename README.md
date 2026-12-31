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

## Installation

The recommended way to install the PypeScript transpiler is to download one of
the
[pre-compiled binaries](https://github.com/ethmarks/pypescript/releases/latest)
for Linux, Windows, or MacOS (note that I've only tested the Linux binary,
though).

You can also build from source! Download
[GHCup](https://www.haskell.org/ghcup/install/) and install GHC 9.14.1 and Cabal
3.16.1.0. Then run:

```sh
git clone https://github.com/ethmarks/pypescript.git
cd pypescript
cabal install
```

## Usage

The PypeScript transpiler reads from stdin and prints to stdout. So you can pipe
your PypeScript code into `pypescript`, then pipe the result into a JS runtime
like `node`:

```sh
echo "5 |> increment |> print" | pypescript | node
```

You can also read from a file:

```sh
pypescript < code.pype | node
```

## Guide

See the [PypeScript docs](https://pypescript.ethmarks.com/) for info about
PypeScript's syntax and builtins.
