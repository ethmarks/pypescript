{-# LANGUAGE TemplateHaskell #-}

module Pypescript.Preamble (preamble) where

import Data.FileEmbed (embedStringFile)
import Data.List (stripPrefix)

preamble :: String
preamble = replace "export const " "const " preambleRaw

preambleRaw :: String
preambleRaw = $(embedStringFile "src/preamble.js")

replace :: (Eq a) => [a] -> [a] -> [a] -> [a]
replace [] _ str = str
replace _ _ [] = []
replace old new str@(x : xs) =
  case stripPrefix old str of
    Just rest -> new ++ replace old new rest
    Nothing -> x : replace old new xs
