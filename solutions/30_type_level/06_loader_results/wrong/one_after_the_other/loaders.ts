// Wrong: waits for each loader before it starts the next
// Caught by: all loaders start at once
/** Fetches one part of a page. Some answer at once, others with a promise. */
export type Load = (id: string) => unknown;

/** A part that the page can do without. */
export interface Optional {
	load: Load;
	fallback: unknown;
}

export type Loaders = Record<string, Load | Optional>;

type Part<One> = One extends { load: (id: string) => infer Result; fallback: infer Fallback }
	? Awaited<Result> | Fallback
	: One extends (id: string) => infer Result
		? Awaited<Result>
		: never;

/** What the page gets: one field for each loader. */
export type PageData<L extends Loaders> = { [Name in keyof L]: Part<L[Name]> };

async function run(loader: Load | Optional, id: string): Promise<unknown> {
	if (typeof loader === "function") return loader(id);
	try {
		return await loader.load(id);
	} catch {
		return loader.fallback;
	}
}

export async function loadPage<L extends Loaders>(loaders: L, id: string): Promise<PageData<L>> {
	const parts: Record<string, unknown> = {};
	for (const [name, loader] of Object.entries(loaders)) parts[name] = await run(loader, id);
	return parts as PageData<L>;
}
