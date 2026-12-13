// keyof T is the union of T's keys, and T[K] is the type stored under key K.
// Together they type functions that take a field name as a string, and the
// compiler rejects a field that does not exist:
//
//	function get<T, K extends keyof T>(obj: T, key: K): T[K] {
//		return obj[key];
//	}
//
// Use them where a column, sort key or form field is chosen by name. A
// plain string parameter there turns every typo into a runtime undefined.
//
// TODO:
//  1. Type key as one of T's keys, and the result as that field's type.
export function pluck<T, K extends keyof T>(rows: readonly T[], key: K): T[K][] {
	return rows.map((row) => row[key]);
}
