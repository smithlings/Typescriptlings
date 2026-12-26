import { test } from "node:test";
import { assertCallers, type Caller } from "../../../runner/types.ts";

// Stage 2: a colleague wrote link(`/teams/${team.id}`). One team had no id yet, and its link led to
// /teams/undefined. The compiler said nothing, because it finds no names in such a route.
//
//  - A route with a text in it that is known only at run time does not compile. That is `string`, and
//    also `/teams/${string}`. If the route is one of several, one such route is enough to refuse the call.
//  - A route made of texts that are all written in the code still works.
//
// It helps the caller if the message says what is wrong with the route.

const head = 'import { link } from "./link.ts";\n';
const accepts = (code: string): Caller => ({ accepts: head + code });
const refuses = (code: string, at: string, says: readonly string[] = [], why = ""): Caller => ({ refuses: head + code, at, says, why });

test("stage 2: a route with a text that nobody knows yet does not compile", () =>
	assertCallers(import.meta.dirname, [
		refuses("export const go = (route: string) => link(route);", "link(route)"),
		refuses("export const go = (route: string) => link(route, { team: 7 });", "link(route, {"),
		refuses(
			`declare const team: { id?: string };\nlink(\`/teams/\${team.id}\`);`,
			"link(`",
			[],
			"The id can be missing, and the link would lead to /teams/undefined.",
		),
		refuses(
			`declare const id: string;\nlink(id ? \`/teams/\${id}\` : "/teams");`,
			"link(id",
			[],
			"One of the two routes is known only at run time.",
		),
		refuses(`declare const team: { id: number };\nlink(\`/teams/\${team.id}/games/:game\`, { game: 3 });`, "link(`"),
		accepts(`declare const page: "teams" | "games";\nlink(\`/\${page}\`);`),
	]));
