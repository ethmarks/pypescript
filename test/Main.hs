module Main (main) where

import Data.Char (isSpace)
import Data.List (dropWhileEnd)
import Pypescript (transpile)
import Pypescript.Emitter (emitProgram)
import Pypescript.Lexer (Token (..), tokenize)
import Pypescript.Parser (Expr (..), Program)
import System.Process (readProcess)
import Test.Hspec

main :: IO ()
main = hspec $ do
  describe "lexer" $ do
    it "basic print" $
      testLex
        "5 |> print"
        [TokNum 5.0, TokPype, TokIdent "print"]
    it "multistep print" $
      testLex
        "5 |> increment |> increment |> print"
        [ TokNum 5.0,
          TokPype,
          TokIdent "increment",
          TokPype,
          TokIdent "increment",
          TokPype,
          TokIdent "print"
        ]
    it "tank and parenthesis" $
      testLex
        "{ it |> (5 |> add) |> that } |> $addFive"
        [ TokBraceL,
          TokIdent "it",
          TokPype,
          TokParenL,
          TokNum 5.0,
          TokPype,
          TokIdent "add",
          TokParenR,
          TokPype,
          TokIdent "that",
          TokBraceR,
          TokPype,
          TokValve "addFive"
        ]
    it "multline" $
      testLex
        ( unlines
            [ "(0 |> (20 |> range))",
              "|> ($fib >> stringify |> map)",
              "|> (`, ` |> join)",
              "|> print"
            ]
        )
        [ TokParenL,
          TokNum 0.0,
          TokPype,
          TokParenL,
          TokNum 20.0,
          TokPype,
          TokIdent "range",
          TokParenR,
          TokParenR,
          TokNewline,
          TokPype,
          TokParenL,
          TokValve "fib",
          TokJoint,
          TokIdent "stringify",
          TokPype,
          TokIdent "map",
          TokParenR,
          TokNewline,
          TokPype,
          TokParenL,
          TokString ", ",
          TokPype,
          TokIdent "join",
          TokParenR,
          TokNewline,
          TokPype,
          TokIdent "print",
          TokNewline
        ]
    it "error on empty valve name" $
      shouldBe
        (tokenize "5 |> $ |> print")
        (Left "valve name cannot be empty")
  describe "emitter" $ do
    it "basic valve" $
      testEmit
        [Pype (NumLiteral 1.3) (Valve "num")]
        "__valve(`num`, 1.3);"
    it "greet" $
      testEmit
        [ Pype
            (Pype (StrLiteral "Ethan") (Pype (NumLiteral 42) (Valve "greet")))
            (Ident "print")
        ]
        "print(__valve(`greet`, 42)(`Ethan`));"
    it "fibonacci" $
      testEmit
        [ Pype
            ( Pype
                (Pype (NumLiteral 1) (Ident "lte"))
                ( Pype
                    ( Tank
                        [ Pype
                            ( Pype
                                ( Pype
                                    ( Pype
                                        (Ident "it")
                                        (Pype (NumLiteral 1) (Ident "sub"))
                                    )
                                    (Valve "fib")
                                )
                                ( Pype
                                    ( Pype
                                        ( Pype
                                            (Ident "it")
                                            (Pype (NumLiteral 2) (Ident "sub"))
                                        )
                                        (Valve "fib")
                                    )
                                    (Ident "add")
                                )
                            )
                            (Ident "that")
                        ]
                    )
                    (Pype (Ident "id") (Ident "branchWith"))
                )
            )
            (Valve "fib"),
          Pype
            ( Pype
                ( Pype
                    ( Pype
                        (NumLiteral 0)
                        ( Pype
                            (NumLiteral 20)
                            (Ident "range")
                        )
                    )
                    ( Pype
                        ( Joint
                            (Valve "fib")
                            (Ident "stringify")
                        )
                        (Ident "map")
                    )
                )
                (Pype (StrLiteral ", ") (Ident "join"))
            )
            (Ident "print")
        ]
        ( unlines
            [ "__valve(`fib`, branchWith(id)(((it) => {",
              "return (add(__valve(`fib`, sub(2)(it)))(__valve(`fib`, sub(1)(it))));",
              "}))(lte(1)));",
              "",
              "print(join(`, `)(map(__joint(read(`fib`), stringify))(range(20)(0))));"
            ]
        )
  describe "full" $ do
    it "basic print" $
      testFull
        "5 |> print"
        "5"
    it "fibonacci" $
      testFull
        ( unlines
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
        )
        "0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181"
    it "greet" $
      testFull
        ( unlines
            [ "$greet <| {",
              "  $number <| it",
              "  that <| {",
              "  $name <| it",
              "  ",
              "  that <| `Hi `",
              "  |> ($name |> add)",
              "  |> (`! Your number is ` |> add)",
              "  |> ($number |> add)",
              "  }",
              "}",
              "% Hi Ethan! Your number is 42",
              "`Ethan` |> (42 |> $greet) |> print"
            ]
        )
        "Hi Ethan! Your number is 42"

testFull :: String -> String -> Expectation
testFull code res =
  fmap
    (tickToQuot . trim)
    (readProcess "node" [] (transpile $ tickToQuot $ trim code))
    >>= (`shouldBe` (tickToQuot $ trim res))

testEmit :: Program -> String -> Expectation
testEmit prog transpiled =
  shouldBe
    (fmap (tickToQuot . trim) $ emitProgram prog)
    (Right (tickToQuot $ trim transpiled))

testLex :: String -> [Token] -> Expectation
testLex code toks = shouldBe (tokenize (tickToQuot code)) (Right toks)

trim :: String -> String
trim = dropWhileEnd isSpace . dropWhile isSpace

tickToQuot :: String -> String
tickToQuot = map (\c -> if c == '`' then '\"' else c)
