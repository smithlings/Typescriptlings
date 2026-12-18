import type { Row } from "./row.ts";

// Your rows. Each must fail on original.ts and pass on duration.ts.
export const breaking: Row[] = [
	{ input: "5ms", want: "error" },
	{ input: "1.5h", want: "error" },
	{ input: "", want: "error" },
];
