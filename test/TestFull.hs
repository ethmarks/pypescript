module TestFull (fullTest) where

import Data.Char (isSpace)
import Data.List (dropWhileEnd)
import Pypescript (transpile)
import System.Process (readProcess)
import Test.Hspec
import TestExamples

fullTest :: Spec
fullTest = describe "full" $ do
  it "basic print" $
    testFull
      "5 |> print"
      "5"
  it "fibonacci" $
    testFull
      fibExample
      "0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181"
  it "greet" $
    testFull
      greetExample
      "Hi Ethan! Your number is 42"
  it "negative" $
    testFull
      "-5 |> (10 |> add) |> print"
      "5"
  it "project euler 15" $
    testFull
      euler15Example
      "137846528820"
  it "project euler 57" $
    testFull
      euler57Example
      "153"
  it "project euler 21" $
    testFull
      euler21Example
      "31626"

testFull :: String -> String -> Expectation
testFull code res =
  fmap
    (tickToQuot . trim)
    (readProcess "node" [] (transpile $ tickToQuot $ trim code))
    >>= (`shouldBe` (tickToQuot $ trim res))

trim :: String -> String
trim = dropWhileEnd isSpace . dropWhile isSpace

tickToQuot :: String -> String
tickToQuot = map (\c -> if c == '`' then '\"' else c)
