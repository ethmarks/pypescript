module Pypescript (transpile) where

import Pypescript.Lexer (tokenize)
import Pypescript.Preamble (preamble)

transpile :: String -> String
transpile code = preamble ++ "\n\n" ++ (show $ tokenize code)
