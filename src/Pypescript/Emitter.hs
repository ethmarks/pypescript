module Pypescript.Emitter (emitProgram) where

import Pypescript.Parser (Expr(..), Program)

emitProgram :: Program -> Either String String
emitProgram exprs = do
  emits <- mapM emit exprs
  let lns = foldl' (\acc ln -> acc ++ ln ++ ";\n\n") "" emits
  Right lns

emit :: Expr -> Either String String
emit (NumLiteral num)
  | num == (fromIntegral int) = Right (show int)
  | otherwise = Right (show num)
  where
    int = truncate num :: Integer
emit (StrLiteral str) = Right ("\"" ++ str ++ "\"")
emit (Ident name) = Right name
emit (Tank exprs) = do
  emits <- mapM emit exprs
  let lns = foldl' (\acc ln -> acc ++ ln ++ ";\n") "" emits
  Right ("((it) -> {\n" ++ lns ++ "})")
emit (Joint lhs rhs) = do
  emittedLhs <- emit lhs
  emittedRhs <- emit rhs
  Right ("__joint(" ++ emittedLhs ++ ", " ++ emittedRhs ++ ")")

emit (Valve _) = Left "standalone valve detected"
emit (Pipe (Valve lhs) (Valve rhs)) = -- piping from a valve into a valve
  Right ("__valve(\"" ++ lhs ++ "\", read(\"" ++ rhs ++ "\")")
emit (Pipe (Valve lhs) rhs) = do -- piping FROM a valve into something
  emittedRhs <- emit rhs
  Right (emittedRhs ++ "(read(\"" ++ lhs ++ "\"))")
emit (Pipe lhs (Valve rhs)) = do -- piping from something INTO a valve
  emittedLhs <- emit lhs
  Right ("__valve(\"" ++ rhs ++ "\", " ++ emittedLhs ++ ")")
emit (Pipe lhs rhs) = do -- generic
  emittedLhs <- emit lhs
  emittedRhs <- emit rhs
  Right (emittedRhs ++ "(" ++ emittedLhs ++ ")")
