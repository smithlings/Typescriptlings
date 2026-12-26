// I AM NOT DONE

// Other people build their apps on this recipe library. It has tests for what it does, and
// none for its types. In version 1.4 `findRecipe` began to return `any`. All tests
// were green, and for a month every typing error in every app compiled.
//
// The tests for that are not run. The compiler reads this file, and a line that should not
// compile gets a comment. If the line does compile one day, the comment is the error:
//
//	// @ts-expect-error A title is a text.
//	findRecipe(7);
//
// The types in recipes.ts are right. In `mutants/` are versions of it with one wrong type
// each. The test puts them in its place, one by one, and says which one you missed.
//
// Done when:
//  - this file compiles with recipes.ts, and with no version in `mutants/`.
//  - it also compiles with `next/recipes.ts`. That version only takes more and gives one
//    more field, and no app breaks from that.
//  - there is no `any`, no `as` and no `!` in it. Export what you declare, or the
//    compiler complains that nobody uses it.
import { findRecipe, scale } from "./recipes.ts";

export const soup = findRecipe("Soup");
export const forTwo = soup && scale(soup, 2);
