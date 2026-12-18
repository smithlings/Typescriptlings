/** One case: what the operator typed, and the milliseconds it means or "error". */
export interface Row {
	input: string;
	want: number | "error";
}
