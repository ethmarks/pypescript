module Main (main) where

import Pypescript.Lexer (tokenize)
import System.IO (getContents)

main :: IO ()
main = do
  input <- getContents
  print $ tokenize input
