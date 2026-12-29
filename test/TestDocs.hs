module TestDocs (docsTest) where

import System.Process (cwd, proc, readCreateProcess)
import Test.Hspec

-- probably the least efficient test ever made, lol.
-- cabal starts a subprocess of node, which parses the jsdoc and then starts a
-- subprocess of cabal to build the binary, then creates a bunch of subprocesses
-- of that binary. this is kinda like an electrical transformer which steps up
-- and then immediately steps back down.
docsTest :: Spec
docsTest = describe "docs" $ it "all docs" $ do
  -- using readCreateProcessWithExitCode would be more efficient and less
  -- fragile, but I don't trust it not to somehow throw a success error code
  -- even though the tests never ran. I think that demanding the exact success
  -- string is better.
  res <- readCreateProcess (proc "node" ["examples.test.ts"]) {cwd = Just "./web"} ""
  res `shouldBe` "all examples passed! yay!\n"
