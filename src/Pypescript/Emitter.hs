module Pypescript.Emitter (emitProgram) where

import Pypescript.Parser (Expr (..), Program)

emitProgram :: Program -> Either String String
emitProgram exprs = do
  emits <- mapM (emit 0) exprs
  let lns = foldl' (\acc ln -> acc ++ ln ++ ";\n\n") "" emits
  Right lns

emit :: Int -> Expr -> Either String String
emit _ (NumLiteral num)
  | num == (fromIntegral int) = Right (show int)
  | otherwise = Right (show num)
  where
    int = truncate num :: Integer
emit _ (StrLiteral str) = Right ("\"" ++ str ++ "\"")
-- Ident special casts
emit depth (Ident "read") = Right $ "read(" ++ frameName depth ++ ")"
emit depth (Ident "store") = Right $ "store(" ++ frameName depth ++ ")"
emit _ (Ident "true") = Right $ "_true"
emit _ (Ident "false") = Right $ "_false"
emit _ (Ident name) = Right name
emit depth (Tank exprs) = do
  emits <- mapM (emit (depth + 1)) exprs
  let lns = foldl' (\acc ln -> acc ++ ln ++ ";\n") "" emits
  Right
    ( "((it) => {\n"
        ++ "const "
        ++ frameName (depth + 1)
        ++ " = __makeFrame("
        ++ frameName depth
        ++ ");\n"
        ++ lns
        ++ "})"
    )
emit depth (Joint lhs rhs) = do
  emittedLhs <- emit depth lhs
  emittedRhs <- emit depth rhs
  Right ("__joint(" ++ emittedLhs ++ ", " ++ emittedRhs ++ ")")
emit depth (Valve name) = Right $ "read(" ++ frameName depth ++ ")(\"" ++ name ++ "\")"
emit depth (Pype lhs (Valve rhs)) = do
  -- pyping from something INTO a valve
  emittedLhs <- emit depth lhs
  Right ("__valve(" ++ frameName depth ++ ", \"" ++ rhs ++ "\", " ++ emittedLhs ++ ")")
emit depth (Pype lhs (Ident "that")) = do
  -- returning
  emittedLhs <- emit depth lhs
  Right ("return (" ++ emittedLhs ++ ")")
emit depth (Pype lhs rhs) = do
  -- generic
  emittedLhs <- emit depth lhs
  emittedRhs <- emit depth rhs
  Right (emittedRhs ++ "(" ++ emittedLhs ++ ")")

frameName :: Int -> String
frameName depth = "__frame" ++ show depth
