module Pypescript (transpile) where

import Pypescript.Emitter (emitProgram)
import Pypescript.Lexer (tokenize)
import Pypescript.Parser (parse)
import Pypescript.Preamble (preamble)

transpile :: String -> String
transpile code = do
  let res = tokenize code >>= parse >>= emitProgram
  case res of
    Left err -> "encountered an error :( " ++ err
    Right out -> preamble ++ "\n\n" ++ out
