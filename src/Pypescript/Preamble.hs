{-# LANGUAGE TemplateHaskell #-}

module Pypescript.Preamble (preamble) where

import Data.FileEmbed (embedStringFile)

preamble :: String
preamble = $(embedStringFile "src/preamble.js")
