module Pypescript.Parser (Expr (..), Program) where

import Pypescript.Lexer (Token (..))

data Expr
  = NumLiteral Double
  | StrLiteral String
  | Ident String
  | Valve String
  | Tank [Expr]
  | Pype Expr Expr
  | Joint Expr Expr
  deriving (Show, Eq)

type Program = [Expr]

parseAtom :: [Token] -> Either String (Expr, [Token])
parseAtom (TokNum num : rest) = Right ((NumLiteral num), rest)
parseAtom (TokString str : rest) = Right ((StrLiteral str), rest)
parseAtom (TokIdent name : rest) = Right ((Ident name), rest)
parseAtom (TokValve name : rest) = Right ((Valve name), rest)
parseAtom (TokBraceL : rest) = Right (Tank [], rest) -- [TODO]
parseAtom (t : _) = Left ("non-atom was passed into parseAtom: " ++ show t)
parseAtom _ = Left "expected more tokens in parseAtom"
