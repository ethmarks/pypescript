module Main (main) where

import qualified Pypescript (someFunc)

main :: IO ()
main = do
  putStrLn "Hello, Haskell!"
  Pypescript.someFunc
