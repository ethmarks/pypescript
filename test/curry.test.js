import { curry, curryl, curryr } from "../src/preamble.js";

const subThree = (a, b, c) => (a - b) - c;
const subThreeCurriedL = curryl(3)(subThree);
const subThreeCurriedR = curryr(3)(subThree);
const subThreeCurried = curry(3)(subThree);
console.log(subThree(5, 2, 1) === subThreeCurriedL(5)(2)(1)); // true
console.log(subThree(5, 2, 1) === subThreeCurriedR(1)(2)(5)); // true
console.log(subThree(5, 2, 1) === subThreeCurried(5)(2)(1)); // true
