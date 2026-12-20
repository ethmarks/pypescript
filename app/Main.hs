module Main (main) where

import Pypescript.Emitter (emitProgram)
-- import Pypescript.Lexer (tokenize)
import Pypescript.Parser (Expr(..), Program)
-- import System.IO (getContents)

test :: Program
test = [
  Pipe (NumLiteral 1.3) (Valve "num"),
  Pipe (Pipe (StrLiteral "Ethan") (Pipe (NumLiteral 42) (Valve "greet"))) (Ident "print")
  ]

main :: IO ()
main = do
  -- input <- getContents
  case emitProgram test of
    Left err -> putStrLn $ "error: " ++ err
    Right out -> putStr out
