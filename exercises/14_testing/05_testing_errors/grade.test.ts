import { test } from "node:test";
import { assertCatchesMutants } from "../../../runner/grade.ts";

test("your tests catch every planted bug", async () => {
	await assertCatchesMutants(import.meta.dirname, "profile.test.ts", "profile.ts");
});
