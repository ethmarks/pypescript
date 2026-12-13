module Pypescript.Lexer (Token(..)) where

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
  | TokNum Double
  | TokString String
  deriving (Show, Eq)
