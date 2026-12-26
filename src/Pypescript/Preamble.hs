{-# LANGUAGE MultilineStrings #-}
{-# LANGUAGE TemplateHaskell #-}

module Pypescript.Preamble (preamble) where

import Data.FileEmbed (embedStringFile)
import Data.Function ((&))
import Data.List (isPrefixOf, stripPrefix)

preamble :: String
preamble =
  preambleRaw
    & replace "export const " "const "
    & stripJsdoc
    & stripComments
    & words
    & unwords
    & ((++) header)

preambleRaw :: String
preambleRaw = $(embedStringFile "src/preamble.js")

header :: String
header =
  """
  // PYPESCRIPT PREAMBLE
  // by Ethan Marks
  // https://github.com/ethmarks/pypescript

  """

stripJsdoc :: String -> String
stripJsdoc [] = []
stripJsdoc remaining = before ++ stripJsdoc (drop 2 rest)
  where
    (before, after) = spanTillString "/**" remaining
    (_, rest) = spanTillString "*/" after

stripComments :: String -> String
stripComments [] = []
stripComments remaining = before ++ stripComments rest
  where
    (before, after) = spanTillString "//" remaining
    (_, rest) = spanTillString "\n" after

spanTillString :: String -> String -> (String, String)
spanTillString breakStr = go
  where
    go :: String -> (String, String)
    go [] = ([], [])
    go s@(c : cs)
      | isPrefixOf breakStr s = ([], s)
      | otherwise =
          let (before, after) = go cs
           in (c : before, after)

replace :: (Eq a) => [a] -> [a] -> [a] -> [a]
replace [] _ str = str
replace _ _ [] = []
replace old new str@(x : xs) =
  case stripPrefix old str of
    Just rest -> new ++ replace old new rest
    Nothing -> x : replace old new xs
