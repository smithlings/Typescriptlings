interface Route {
	method: string;
	path: string;
	/** The JSON Schema that the server checks the body with. */
	body: object;
}
type Paths = Record<string, Record<string, { body: object }>>;

function undescribed(routes: Route[], paths: Paths): string[] {
	const missing = routes.filter(({ method, path }) => !paths[path]?.[method]);
	return missing.map(({ method, path }) => `${method} ${path}`);
}

export { undescribed };
