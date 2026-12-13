module Main (main) where

import qualified Pypescript (transpile)

input :: String
input = "this"

main :: IO ()
main = do
  putStrLn (Pypescript.transpile input)
