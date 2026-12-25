import assert from "node:assert/strict";
import { test } from "node:test";
import { start } from "./code.ts";

import { z } from "zod";

test("good fees start the program, and bad ones stop it with the name of the field", () => {
	assert.match(start('{"adult":1200,"child":600}'), /ready/);
	assert.throws(() => start('{"adult":1200}'), (err) => err instanceof z.ZodError && /child/.test(err.message));
	assert.throws(() => start('{"adult":1200,'), SyntaxError);
});
