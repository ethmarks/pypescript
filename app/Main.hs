module Main (main) where

import Pypescript (transpile)

main :: IO ()
main = do
  input <- getContents
  print $ transpile input
