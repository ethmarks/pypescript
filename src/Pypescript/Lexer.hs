module Pypescript.Lexer (Token (..), tokenize) where

import Data.Char (isAlpha, isAlphaNum, isDigit)
import Text.Read (readMaybe)

data Token
  = TokPype
  | TokBackPype
  | TokJoint
  | TokParenL
  | TokParenR
  | TokBraceL
  | TokBraceR
  | TokNewline
  | TokValve String
  | TokIdent String
  | TokNum Double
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
    go acc ('|' : '>' : rest) = go (TokPype : acc) rest
    go acc ('<' : '|' : rest) = go (TokBackPype : acc) rest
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
    go acc ('$' : rest) = do
      let (name, restrest) = span isIdentChar rest
      if name == ""
        then Left "valve name cannot be empty"
        else go ((TokValve name) : acc) restrest

    -- string literals
    go acc ('"' : rest) = do
      (str, restrest) <- readString rest
      go (TokString str : acc) restrest

    -- negative numbers
    go acc ('-' : rest) = do
      (num, numRest) <- readNum rest
      go ((TokNum $ negate num) : acc) numRest

    -- everything else
    go acc (c : rest)
      | isAlpha c =
          let (name, identRest) = span isIdentChar (c : rest)
           in go ((TokIdent name) : acc) identRest
      | isDigit c = do
          (num, numRest) <- readNum (c : rest)
          go ((TokNum num) : acc) numRest
      | otherwise = Left ("unrecognized char: '" ++ [c] ++ "'")

readNum :: String -> Either String (Double, String)
readNum input = case (readMaybe numStr :: Maybe Double) of
  Just num -> Right (num, numRest)
  Nothing -> Left ("couldn't parse number: " ++ numStr)
  where
    (numStr, numRest) = span (\x -> isDigit x || x == '.') input

readString :: String -> Either String (String, String)
readString input = go [] input
  where
    go _ [] = Left "no closing quote found"
    -- escape chars
    go acc ('\\' : '"' : rest) = go ('"' : '\\' : acc) rest
    -- once closing quote is found, return the quote body and what's left
    go acc ('"' : rest) = Right (reverse acc, rest)
    -- normal
    go acc (c : rest) = go (c : acc) rest

isIdentChar :: Char -> Bool
isIdentChar '_' = True
isIdentChar '.' = True
isIdentChar c = isAlphaNum c
