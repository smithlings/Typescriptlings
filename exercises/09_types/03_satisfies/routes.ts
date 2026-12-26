// I AM NOT DONE

// Giving a constant a wide type, by annotation or by `as`, throws away what
// TypeScript knew about it: the exact keys are gone, so routes.hmoe compiles
// and reading any key may be undefined. `as` also checks almost nothing. The
// `satisfies` operator checks the value against a type but keeps the narrow
// type the value already has:
//
//	const server = { port: 8080, host: "localhost" } satisfies ServerConfig;
//	server.port.toFixed(0); // port is still the number 8080
//
// Done when: `href` resolves each name in `routes` to its path, and
// `RouteName` accepts only the real route names, and a route in routes.ts
// with a field of the wrong type does not compile.
export interface Route {
	path: string;
	auth: boolean;
}

export const routes = {
	home: { path: "/", auth: false },
	dashboard: { path: "/dashboard", auth: true },
	settings: { path: "/settings", auth: true },
} as Record<string, Route>;

/** `typeof routes` is the type of the object above, and `keyof` takes the names of its fields. */
export type RouteName = keyof typeof routes;

export function href(name: RouteName): string {
	return routes[name].path;
}
