module Main (main) where

-- import qualified Pypescript (transpile)
import qualified Pypescript.Lexer (tokenize)
import System.IO (getContents)

main :: IO ()
main = do
  input <- getContents
  print $ Pypescript.Lexer.tokenize input
