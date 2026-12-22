compile:
    cabal build

run:
    cabal run -v0

test:
    cabal test

[working-directory("web")]
serve:
    pnpm serve

alias c := compile
alias r := run
alias t := test
alias s := serve
