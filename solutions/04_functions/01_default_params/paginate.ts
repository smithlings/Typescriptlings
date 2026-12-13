// A parameter with a default can be left out, and TypeScript infers its type
// from the default:
//
//	function page(items: string[], size = 20) { ... }
//
// The default applies when the argument is undefined, so callers can pass
// undefined to mean "use the default".
//
// TODO:
//  1. Give perPage a default of 10 so callers can leave it out.
export function pageCount(total: number, perPage = 10): number {
	return Math.ceil(total / perPage);
}
