// I AM NOT DONE

// Annotating a constant with a wide type (const r: Record<string, Route>)
// throws away what TypeScript knew about it: the exact keys are gone, so
// routes.hmoe compiles. `satisfies` checks the value against the type but
// keeps the narrow type the value already has:
//
//	const routes = { home: "/", about: "/about" } satisfies Record<string, string>;
//	routes.hmoe; // error: no such key
//
// Use it for config objects and lookup tables.
//
// TODO:
//  1. Use satisfies so RouteName is the union of the real keys.
export interface Route {
	path: string;
	auth: boolean;
}

export const routes = {
	home: { path: "/", auth: false },
	dashboard: { path: "/dashboard", auth: true },
	settings: { path: "/settings", auth: true },
} as Record<string, Route>;

export type RouteName = keyof typeof routes;

export function href(name: RouteName): string {
	return routes[name].path;
}
