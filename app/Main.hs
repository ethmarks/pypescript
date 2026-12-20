module Main (main) where

import Pypescript.Emitter (emitProgram)
-- import Pypescript.Lexer (tokenize)
-- import System.IO (getContents)
import Pypescript.Parser (Expr (..), Program)

test :: Program
test =
  [ Pype
      ( Pype
          (Pype (NumLiteral 1) (Ident "lte"))
          ( Pype
              ( Tank
                  [ Pype
                      ( Pype
                          ( Pype
                              ( Pype
                                  (Ident "it")
                                  (Pype (NumLiteral 1) (Ident "sub"))
                              )
                              (Valve "fib")
                          )
                          ( Pype
                              ( Pype
                                  ( Pype
                                      (Ident "it")
                                      (Pype (NumLiteral 2) (Ident "sub"))
                                  )
                                  (Valve "fib")
                              )
                              (Ident "add")
                          )
                      )
                      (Ident "that")
                  ]
              )
              (Pype (Ident "id") (Ident "branchWith"))
          )
      )
      (Valve "fib"),
    Pype (NumLiteral 1.3) (Valve "num"),
    Pype
      (Pype (StrLiteral "Ethan") (Pype (NumLiteral 42) (Valve "greet")))
      (Ident "print")
  ]

main :: IO ()
main = do
  -- input <- getContents
  case emitProgram test of
    Left err -> putStrLn $ "error: " ++ err
    Right out -> putStr out
