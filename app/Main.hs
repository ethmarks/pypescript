module Main (main) where

import Pypescript (transpile)

main :: IO ()
main = getContents >>= (putStrLn . transpile)
