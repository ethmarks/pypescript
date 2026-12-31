{-# LANGUAGE MultilineStrings #-}

module Pypescript (transpile, run) where

import Control.Monad ((>=>))
import Pypescript.Emitter (emitProgram)
import Pypescript.Lexer (tokenize)
import Pypescript.Parser (parse)
import Pypescript.Preamble (preamble)
import System.Environment (getArgs)
import System.Exit (exitFailure)
import System.IO (hIsTerminalDevice, hPutStrLn, stderr, stdin)

run :: IO ()
run = getArgs >>= processArgs

-- honestly this is just an excuse to use these fancy kleisi arrows
transpile :: String -> Either String String
transpile = tokenize >=> parse >=> emitProgram >=> prependPreamble
  where
    prependPreamble = pure . ((++) (preamble ++ "\n\n"))

processArgs :: [String] -> IO ()
processArgs ["help"] = putStrLn helpMsg
processArgs ["-h"] = putStrLn helpMsg
processArgs ["--help"] = putStrLn helpMsg
processArgs ["-e", code] = transpileCmd code
processArgs ["--eval", code] = transpileCmd code
processArgs [] = do
  -- true if its running interactively, and therefore isn't being piped into
  isTty <- hIsTerminalDevice stdin
  if isTty
    then putStrLn helpMsg
    else getContents >>= transpileCmd
processArgs args = do
  putStrLn $ "unrecognized arguments: " ++ unwords args
  exitFailure

transpileCmd :: String -> IO ()
transpileCmd code = do
  case transpile code of
    Left err -> hPutStrLn stderr err >> exitFailure
    Right program -> putStrLn program

helpMsg :: String
helpMsg =
  """
  PypeScript CLI v1.0.0

  Transpiles PypeScript to JavaScript

  Usage:
    pypescript -e, <code>     transpiles inline code
    pypescript --eval <code>  same as -e
    pypescript < file.pype    reads from stdin and transpiles
    pypescript help           prints this help screen :D

  https://pypescript.ethmarks.com/
  https://github.com/ethmarks/pypescript
  """
