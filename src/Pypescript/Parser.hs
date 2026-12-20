module Pypescript.Parser (Expr (..), Program, parse) where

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

parse :: [Token] -> Either String Program
parse toks = do
  (program, _) <- parseBlock Nothing toks
  Right program

-- parses a tank or program
parseBlock :: Maybe Token -> [Token] -> Either String ([Expr], [Token])
parseBlock stop toks = go [] toks
  where
    go :: [Expr] -> [Token] -> Either String ([Expr], [Token])
    go acc ts = case (skipped, stop) of
      -- end of program
      ([], Nothing) -> Right (reverse acc, [])
      -- unclosed tank
      ([], Just _) -> Left "unclosed tank"
      -- closed tank
      ((t : afterClosing), Just s) | t == s -> Right (reverse acc, afterClosing)
      -- inside block
      _ -> do
        (expr, rest) <- parseExpr skipped
        let next = expr : acc
        case (rest, stop) of
          -- end of program
          ([], Nothing) -> Right (reverse next, [])
          -- unclosed tank
          ([], Just _) -> Left "unclosed tank"
          -- consumes statement separator
          ((TokNewline : afterNewlines), _) -> go next afterNewlines
          -- closed tank
          ((t : afterClosing), Just s) | t == s -> Right (reverse next, afterClosing)
          _ -> Left "expected newline or closing brace in block"
      where
        skipped = skipNewlines ts

-- parses a leading (a leading (a leading atom followed by zero or more joints)
-- followed by zero or more forward pypes) followed by zero or more backpypes
parseExpr :: ParseFn
parseExpr toks = do
  (lhs, rest) <- parsePype toks
  case skipNewlines rest of
    (TokBackPype : afterBackPype) -> do
      (rhs, restrest) <- parseExpr afterBackPype
      Right (Pype rhs lhs, restrest)
    _ -> Right (lhs, rest)

-- parses a leading (a leading atom followed by zero or more joints) followed by
-- zero or more forward pypes
parsePype :: ParseFn
parsePype toks = parseJoint toks >>= go
  where
    go :: (Expr, [Token]) -> Either String (Expr, [Token])
    go (acc, ts) = case skipNewlines ts of
      (TokPype : afterPype) -> do
        (next, rest) <- parseJoint afterPype
        go (Pype acc next, rest)
      _ -> Right (acc, ts)

-- parses a leading atom followed by zero or more joints
parseJoint :: ParseFn
parseJoint toks = parseAtom toks >>= go
  where
    go :: (Expr, [Token]) -> Either String (Expr, [Token])
    go (acc, ts) = case skipNewlines ts of
      (TokJoint : afterJoint) -> do
        (next, rest) <- parseAtom afterJoint
        go (Joint acc next, rest)
      _ -> Right (acc, ts)

parseAtom :: ParseFn
parseAtom (TokNum num : rest) = Right ((NumLiteral num), rest)
parseAtom (TokString str : rest) = Right ((StrLiteral str), rest)
parseAtom (TokIdent name : rest) = Right ((Ident name), rest)
parseAtom (TokValve name : rest) = Right ((Valve name), rest)
parseAtom (TokBraceL : rest) = do
  (exprs, restrest) <- parseBlock (Just TokBraceR) rest
  Right (Tank exprs, restrest)
parseAtom (TokParenL : rest) = do
  (expr, restrest) <- parseExpr $ skipNewlines rest
  case skipNewlines restrest of
    (TokParenR : afterParen) -> Right (expr, afterParen)
    [] -> Left "unclosed parenthesis"
    _ -> Left "expected close parenthesis"
parseAtom (t : _) = Left ("non-atom was passed into parseAtom: " ++ show t)
parseAtom _ = Left "expected more tokens in parseAtom"

skipNewlines :: [Token] -> [Token]
skipNewlines = dropWhile (== TokNewline)
