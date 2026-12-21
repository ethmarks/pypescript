module TestEmitter (emitterTest) where

import Data.Char (isSpace)
import Data.List (dropWhileEnd)
import Pypescript.Emitter (emitProgram)
import Pypescript.Parser (Expr (..), Program)
import Test.Hspec

emitterTest :: Spec
emitterTest = describe "emitter" $ do
  it "basic valve" $
    testEmit
      [Pype (NumLiteral 1.3) (Valve "num")]
      "__valve(__frame0, `num`, 1.3);"
  it "greet" $
    testEmit
      [ Pype
          (Pype (StrLiteral "Ethan") (Pype (NumLiteral 42) (Valve "greet")))
          (Ident "print")
      ]
      "print(__valve(__frame0, `greet`, 42)(`Ethan`));"
  it "fibonacci" $
    testEmit
      [ Pype
          ( Pype
              (Pype (NumLiteral 1) (Ident "lte"))
              ( Pype
                  ( Tank
                      [ Pype
                          ( Pype
                              ( Pype
                                  ( Pype
                                      (Ident "it")
                                      (Pype (NumLiteral 1) (Ident "sub"))
                                  )
                                  (Valve "fib")
                              )
                              ( Pype
                                  ( Pype
                                      ( Pype
                                          (Ident "it")
                                          (Pype (NumLiteral 2) (Ident "sub"))
                                      )
                                      (Valve "fib")
                                  )
                                  (Ident "add")
                              )
                          )
                          (Ident "that")
                      ]
                  )
                  (Pype (Ident "id") (Ident "branchWith"))
              )
          )
          (Valve "fib"),
        Pype
          ( Pype
              ( Pype
                  ( Pype
                      (NumLiteral 0)
                      ( Pype
                          (NumLiteral 20)
                          (Ident "range")
                      )
                  )
                  ( Pype
                      ( Joint
                          (Valve "fib")
                          (Ident "stringify")
                      )
                      (Ident "map")
                  )
              )
              (Pype (StrLiteral ", ") (Ident "join"))
          )
          (Ident "print")
      ]
      ( unlines
          [ "__valve(__frame0, `fib`, branchWith(id)(((it) => {",
            "const __frame1 = __makeFrame(__frame0);",
            "return (add(__valve(__frame1, `fib`, sub(2)(it)))(__valve(__frame1, `fib`, sub(1)(it))));",
            "}))(lte(1)));",
            "",
            "print(join(`, `)(map(__joint(read(__frame0)(`fib`), stringify))(range(20)(0))));"
          ]
      )

testEmit :: Program -> String -> Expectation
testEmit prog transpiled =
  shouldBe
    (fmap (tickToQuot . trim) $ emitProgram prog)
    (Right (tickToQuot $ trim transpiled))

trim :: String -> String
trim = dropWhileEnd isSpace . dropWhile isSpace

tickToQuot :: String -> String
tickToQuot = map (\c -> if c == '`' then '\"' else c)
