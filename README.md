# PypeScript

PypeScript is a silly little pipeline language that transpiles to JavaScript

![screenshot of some PypeScript code to compute '52 choose 5'](./.github/cards_screenshot.png)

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

See the [PypeScript docs](https://pypescript.ethmarks.com/) for a bunch of info
about PypeScript's syntax and builtins.

![screenshot of some PypeScript code to compute the 15th Fibonacci number](./.github/fib_screenshot.png)

## Tech Stack

> [!NOTE]
> If you want a bunch more detail, check out the
> [About page](https://pypescript.ethmarks.com/about/) on the PypeScript site.

- Transpiler: Haskell with a recursive descent parser
- Builtins: JavaScript with all the docs written as JSDoc comments
- Site: [Lume](https://lume.land/) and TypeScript
- Grammar: Tree-sitter, you can see my repo here:
  [tree-sitter-pypescript](https://github.com/ethmarks/tree-sitter-pypescript)
