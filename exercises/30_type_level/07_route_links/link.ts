// I AM NOT DONE

// The site of a football league has links all over, and people wrote them by hand:
// `/teams/${team.id}/games/${gmae}`. Two of them led to /teams/undefined. `link` builds them:
//
//	link("/teams/:team/games/:game", { team: 7, game: "cup final" }); // "/teams/7/games/cup%20final"
//
// A part that starts with a colon is a place for a value, and the rest of the part is its name.
// Every route here starts with a slash and has at least one such part. A type can take a text apart:
//
//	type First<T> = T extends `${infer Word} ${string}` ? Word : T; // First<"a b c"> is "a"
//
// Done when: `link` works for any route that is written out in the call:
//  - It asks for exactly the values that the route names. A missing, wrong or extra name does not
//    compile. If some values are there and one is missing, the message names it.
//  - A value is a number or any text and nothing else, and the link leads to that route and back to that value.
//    "", "." and ".." cannot be part of an address, so they throw an Error.
//  - The rest of the route stays as it is, also a slash at its end.
//  - your code has no `any` and no `!`, and at most one `as`, inside `link`.
export function link(route: string, values: Record<string, string | number> = {}): string {
	return route.replace(/:(\w+)/g, (_, name) => `${values[name]}`);
}
