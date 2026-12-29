{-# LANGUAGE LambdaCase #-}
{-# LANGUAGE MultilineStrings #-}

module Pypescript (transpile, run) where

import Control.Monad ((>=>))
import Pypescript.Emitter (emitProgram)
import Pypescript.Lexer (tokenize)
import Pypescript.Parser (parse)
import Pypescript.Preamble (preamble)
import System.Environment (getArgs)
import System.IO (hIsTerminalDevice, hPutStrLn, stderr, stdin)

run :: IO ()
run = getArgs >>= processArgs

-- honestly this is just an excuse to use these fancy kleisi arrows
transpile :: String -> Either String String
transpile = tokenize >=> parse >=> emitProgram >=> prependPreamble
  where
    prependPreamble = pure . ((++) (preamble ++ "\n\n"))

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
transpileCmd code = do
  case transpile code of
    Left err -> hPutStrLn stderr err
    Right program -> putStrLn program

helpMsg :: String
helpMsg =
  """
  PypeScript CLI

  Commands:
    transpile       transpiles a PypeScript program to JavaScript.
    help            prints this help screen!
  """
