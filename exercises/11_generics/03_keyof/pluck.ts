// I AM NOT DONE

// keyof T is the union of T's keys, and T[K] is the type stored under key K.
// They type functions that take a field name as a string, where a plain
// string parameter would turn every typo into a runtime undefined:
//
//	type Invoice = { id: string; totalCents: number };
//	type Field = keyof Invoice; // "id" | "totalCents"
//	type Total = Invoice["totalCents"]; // number
//
// pluck below already rejects a field that does not exist. The test file
// still does not compile: read the error.
//
// Done when: `pluck` returns one field from each row, typed as that field's
// type (number[] for totalCents), and a field that does not exist does not
// compile.
export function pluck<T>(rows: readonly T[], key: keyof T): T[keyof T][] {
	return rows.map((row) => row[key]);
}
