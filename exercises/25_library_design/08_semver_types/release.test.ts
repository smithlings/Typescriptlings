import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { bumps } from "./release.ts";

// The answers are stored as hashes so they are not in the repo in plain text.
const ANSWERS: Record<keyof typeof bumps, string> = {
	widenParameter: "dec4d3927cb33315b057e2098c55cab67a4ebd96472511295ce1e2418c08f3b9",
	addMemberToReturnedUnion: "80ed13e32733328af2d16b82c0c8fe31a1859500c5393cd3d5c6f57fcd7def31",
	addOptionalFieldToReturnedObject: "543309aa770e6bd0ece2a036c8e48c525b2878449e2c4946d1a6b8a68a0f1504",
	addRequiredFieldToInput: "5438924a53f2a7d66a9bf72de186fd6481c55e717604523f06ee70f6fc06cd65",
	narrowParameter: "28ebd5477c5e6fc126fb157c2256c73b62913e85693ea0263a91f229f7d1854d",
	addMemberToCallbackParameter: "cb67331bcdb04cb0dc69249fd50a1638f4f11ba338c0e8afcae61cdb4a4b1969",
	throwInsteadOfUndefined: "3236eeea18eb79096e754acade1218ec5b219a7b56f021fe4b175cd737281af8",
	docCommentOnly: "4fdaef2c4bae4f94569b6f085e18e888286e85c06627c15a63c1976f93809c36",
};

for (const [name, hash] of Object.entries(ANSWERS)) {
	test(`${name} has the right bump`, () => {
		const bump = bumps[name as keyof typeof bumps];
		const right = createHash("sha256").update(`${name} ${bump}`).digest("hex") === hash;
		assert.ok(
			right,
			`"${bump}" is not right for ${name}: write down a caller's code for 2.3.0 and see what the change does to it, and what it makes possible`,
		);
	});
}
