import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import { card, toPublic, type User } from "./profile.ts";

const ada: User = {
	id: "u1",
	name: "Ada",
	city: "Bonn",
	about: "Climbs, reads, burns toast",
	email: "ada@example.com",
	passwordHash: "$argon2id$v=19$abc",
};
const shown = { id: "u1", name: "Ada", city: "Bonn", about: "Climbs, reads, burns toast" };

test("a stranger gets four fields and no more", () => {
	assert.deepEqual(JSON.parse(JSON.stringify(toPublic(ada))), shown, "this is what the browser of a stranger receives");
	assert.equal(card(toPublic(ada)), "Ada from Bonn: Climbs, reads, burns toast");
	assert.equal(ada.email, "ada@example.com", "toPublic changed the user");
});

test("a field that is added next year stays private", () => {
	const later = { ...ada, phone: "0151 234" };
	assert.deepEqual(JSON.parse(JSON.stringify(toPublic(later))), shown);
});

const head = 'import type { PublicProfile } from "./profile.ts";\ndeclare const profile: PublicProfile;\n';

test("the type of a profile has the same four fields", () =>
	assertCallers(import.meta.dirname, [
		{
			accepts: `${head}export const names: ("id" | "name" | "city" | "about")[] = [] as (keyof PublicProfile)[];`,
			why: "PublicProfile has a field too many.",
		},
		{ accepts: `${head}export const texts: string[] = [profile.id, profile.name, profile.city, profile.about];` },
		{
			accepts: `${head}export const same: PublicProfile = { id: "u2", name: "Bo", city: "Kiel", about: "" };\nexport const other = profile;`,
		},
		{ refuses: `${head}export const mail = profile.email;`, at: "profile.email" },
		{ refuses: `${head}export const hash = profile.passwordHash;`, at: "profile.passwordHash" },
	]));
