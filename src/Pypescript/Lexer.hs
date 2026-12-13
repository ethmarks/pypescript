module Pypescript.Lexer (Token(..), tokenize) where

import Data.Char (isAlphaNum, isAlpha, isDigit)

isIdentChar :: Char -> Bool
isIdentChar '_' = True
isIdentChar '-' = True
isIdentChar c = isAlphaNum c

data Token
  = TokPipe
  | TokBackPipe
  | TokJoint

  | TokParenL
  | TokParenR
  | TokBraceL
  | TokBraceR
  | TokNewline

  | TokValve String
  | TokIdent String
  | TokNum String
  | TokString String
  deriving (Show, Eq)

tokenize :: String -> Either String [Token]
tokenize input = go [] input
  where
    go :: [Token] -> String -> Either String [Token]

    -- tokens are prepended rather than appended, so I need to reverse the token
    -- list once the string is empty
    go acc [] = Right (reverse acc)

    -- multi-char special tokens
    go acc ('|' : '>' : rest) = go (TokPipe : acc) rest
    go acc ('<' : '|' : rest) = go (TokBackPipe : acc) rest
    go acc ('>' : '>' : rest) = go (TokJoint : acc) rest

    -- single char special tokens
    go acc ('(' : rest) = go (TokParenL : acc) rest
    go acc (')' : rest) = go (TokParenR : acc) rest
    go acc ('{' : rest) = go (TokBraceL : acc) rest
    go acc ('}' : rest) = go (TokBraceR : acc) rest
    go acc ('\n' : rest) = go (TokNewline : acc) rest
    go acc (' ' : rest) = go acc rest
    go acc ('\t' : rest) = go acc rest

    -- skip everything in the comment until newline, but keep the newline
    go acc ('%' : rest) = go acc (dropWhile (/= '\n') rest)

    -- valves
    go acc ('$' : rest) = go ((TokValve name) : acc) restrest
      where (name, restrest) = span isIdentChar rest

    go acc (c : rest)
      | isAlpha c = go ((TokIdent name) : acc) identRest
      | isDigit c = go ((TokNum num) : acc) numRest
      | otherwise = Left ("error for some reason on char: " ++ [c])
        where
          (name, identRest) = span isIdentChar (c: rest)
          (num, numRest) = span (\x -> isDigit x || x == '.') (c : rest)
