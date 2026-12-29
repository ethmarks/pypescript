module Main (main) where

import Test.Hspec
import TestDocs (docsTest)
import TestEmitter (emitterTest)
import TestFull (fullTest)
import TestLexer (lexerTest)

main :: IO ()
main = hspec $ sequence_ [lexerTest, emitterTest, fullTest, docsTest]
