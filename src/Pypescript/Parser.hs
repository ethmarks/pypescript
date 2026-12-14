module Pypescript.Parser (Expr(..), parse) where

import Pypescript.Lexer (Token(..))

data Expr
  = NumLiteral Double
  | StrLiteral String
  | Ident String
  | Valve String
  | Tank [Expr]
  | Pipe Expr Expr
  | Joint Expr Expr
  deriving (Show, Eq)

-- parser is too hard; ill do it later
parse :: [Token] -> Either String [Expr]
parse tokens = go [] tokens
  where
    go :: [Expr] -> [Token] -> Either String [Expr]
    go acc [] = Right (reverse acc)
    go _ _ = Left "error"
