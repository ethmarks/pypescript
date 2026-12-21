module TestLexer (lexerTest) where

import Pypescript.Lexer (Token (..), tokenize)
import Test.Hspec
import TestExamples

lexerTest :: Spec
lexerTest = describe "lexer" $ do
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
      [TokBraceL, TokIdent "it", TokPype, TokParenL, TokNum 5.0, TokPype, TokIdent "add", TokParenR, TokPype, TokIdent "that", TokBraceR, TokPype, TokValve "addFive"]
  it "multline" $
    testLex
      fibExample
      [TokValve "fib", TokNewline, TokBackPype, TokParenL, TokNum 1.0, TokPype, TokIdent "lte", TokParenR, TokNewline, TokPype, TokParenL, TokNewline, TokBraceL, TokIdent "that", TokNewline, TokBackPype, TokParenL, TokIdent "it", TokPype, TokParenL, TokNum 1.0, TokPype, TokIdent "sub", TokParenR, TokPype, TokValve "fib", TokParenR, TokNewline, TokPype, TokParenL, TokParenL, TokIdent "it", TokPype, TokParenL, TokNum 2.0, TokPype, TokIdent "sub", TokParenR, TokPype, TokValve "fib", TokParenR, TokPype, TokIdent "add", TokParenR, TokNewline, TokBraceR, TokNewline, TokPype, TokParenL, TokIdent "id", TokPype, TokIdent "branchWith", TokParenR, TokNewline, TokParenR, TokNewline, TokNewline, TokParenL, TokNum 0.0, TokPype, TokParenL, TokNum 20.0, TokPype, TokIdent "range", TokParenR, TokParenR, TokNewline, TokPype, TokParenL, TokValve "fib", TokJoint, TokIdent "stringify", TokPype, TokIdent "map", TokParenR, TokNewline, TokPype, TokParenL, TokString ", ", TokPype, TokIdent "join", TokParenR, TokNewline, TokPype, TokIdent "print"]
  it "error on empty valve name" $
    shouldBe
      (tokenize "5 |> $ |> print")
      (Left "valve name cannot be empty")

testLex :: String -> [Token] -> Expectation
testLex code toks = shouldBe (tokenize (tickToQuot code)) (Right toks)

tickToQuot :: String -> String
tickToQuot = map (\c -> if c == '`' then '\"' else c)
