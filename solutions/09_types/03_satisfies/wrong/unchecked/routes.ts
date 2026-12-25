// Wrong: the cast is gone, but nothing checks the routes against Route
// Caught by: a route with a wrong field does not compile
export interface Route {
	path: string;
	auth: boolean;
}

export const routes = {
	home: { path: "/", auth: false },
	dashboard: { path: "/dashboard", auth: true },
	settings: { path: "/settings", auth: true },
};

export type RouteName = keyof typeof routes;

export function href(name: RouteName): string {
	return routes[name].path;
}
