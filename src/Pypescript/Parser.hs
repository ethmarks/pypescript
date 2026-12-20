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

type ParseFn = [Token] -> Either String (Expr, [Token])

parseAtom :: ParseFn
parseAtom (TokNum num : rest) = Right ((NumLiteral num), rest)
parseAtom (TokString str : rest) = Right ((StrLiteral str), rest)
parseAtom (TokIdent name : rest) = Right ((Ident name), rest)
parseAtom (TokValve name : rest) = Right ((Valve name), rest)
parseAtom (TokBraceL : rest) = Right (Tank [], rest) -- [TODO]
parseAtom (TokParenL : rest) = Left $ show rest -- [TODO]
parseAtom (t : _) = Left ("non-atom was passed into parseAtom: " ++ show t)
parseAtom _ = Left "expected more tokens in parseAtom"

-- parses zero or more joint tokens
parseJoint :: ParseFn
parseJoint toks = do
  (lhs, rest) <- parseAtom toks
  go lhs rest
  where
    go :: Expr -> [Token] -> Either String (Expr, [Token])
    go acc ts = case skipNewlines ts of
      (TokJoint : restrest) -> do
        (next, restrestrest) <- parseAtom restrest
        go (Joint acc next) restrestrest
      _ -> Right (acc, ts)

skipNewlines :: [Token] -> [Token]
skipNewlines = dropWhile (== TokNewline)
