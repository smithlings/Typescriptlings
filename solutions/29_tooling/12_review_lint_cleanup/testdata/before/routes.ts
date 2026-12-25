export type Handler = (body: string) => Promise<{ status: number; text: string }>;

const routes = new Map<string, Handler>();

export function route(path: string, handler: Handler): void {
	routes.set(path, handler);
}

export async function answer(path: string, body: string): Promise<{ status: number; text: string }> {
	const handler = routes.get(path);
	if (handler === undefined) return { status: 404, text: "No such page" };
	return handler(body);
}
