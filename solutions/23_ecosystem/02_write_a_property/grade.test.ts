import { test } from "node:test";
import { assertCatchesMutants } from "../../../runner/grade.ts";

test("your tests catch every broken version of chunk", async () => {
	await assertCatchesMutants(import.meta.dirname, "chunk.test.ts", "chunk.ts");
});
