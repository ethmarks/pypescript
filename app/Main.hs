{-# LANGUAGE LambdaCase #-}
{-# LANGUAGE MultilineStrings #-}

module Main (main) where

import Data.Maybe (fromJust)
import Pypescript (transpile)
import System.Environment (getArgs)

main :: IO ()
main = getArgs >>= processArgs

processArgs :: [String] -> IO ()
processArgs args
  | any (`elem` args) ["help", "--help", "-h"] = putStrLn helpMsg
  | evalCode /= Nothing = putStrLn $ transpile $ fromJust evalCode
  | args == [] = getContents >>= (putStrLn . transpile)
  | otherwise = putStrLn $ "unrecognized arguments: " ++ unwords args
  where
    evalCode = isEvalMode args

isEvalMode :: [String] -> Maybe String
isEvalMode ["-e", code] = Just code
isEvalMode ["--eval", code] = Just code
isEvalMode _ = Nothing

helpMsg :: String
helpMsg =
  """
  PypeScript CLI

  Commands:
    transpile       transpiles a PypeScript program to JavaScript.
    help            prints this help screen!
  """
