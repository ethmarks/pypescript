{-# LANGUAGE LambdaCase #-}
{-# LANGUAGE MultilineStrings #-}

module Pypescript (transpile, run) where

import Pypescript.Emitter (emitProgram)
import Pypescript.Lexer (tokenize)
import Pypescript.Parser (parse)
import Pypescript.Preamble (preamble)
import System.Environment (getArgs)
import System.IO (hIsTerminalDevice, stdin)

run :: IO ()
run = getArgs >>= processArgs

transpile :: String -> String
transpile code = do
  let res = tokenize code >>= parse >>= emitProgram
  case res of
    Left err -> "encountered an error :( " ++ err
    Right out -> preamble ++ "\n\n" ++ out

processArgs :: [String] -> IO ()
processArgs args
  | any (`elem` args) ["help", "--help", "-h"] = putStrLn helpMsg
processArgs ["-e", code] = transpileCmd code
processArgs ["--eval", code] = transpileCmd code
processArgs [] = do
  -- true if its running interactively, and therefore isn't being piped into
  isTty <- hIsTerminalDevice stdin
  if isTty
    then putStrLn helpMsg
    else getContents >>= transpileCmd
processArgs args = putStrLn $ "unrecognized arguments: " ++ unwords args

transpileCmd :: String -> IO ()
transpileCmd = putStrLn . transpile

helpMsg :: String
helpMsg =
  """
  PypeScript CLI

  Commands:
    transpile       transpiles a PypeScript program to JavaScript.
    help            prints this help screen!
  """
