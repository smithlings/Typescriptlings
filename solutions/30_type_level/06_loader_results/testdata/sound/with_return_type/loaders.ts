// Sound: `ReturnType` takes the result out of the function, so there is less `infer` to read
/** Fetches one part of a page. Some answer at once, others with a promise. */
export type Load = (id: string) => unknown;

/** A part that the page can do without. */
export interface Optional {
	load: Load;
	fallback: unknown;
}

export type Loaders = Record<string, Load | Optional>;

type Part<One> = One extends Load
	? Awaited<ReturnType<One>>
	: One extends Optional
		? Awaited<ReturnType<One["load"]> | One["fallback"]>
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
	const parts = await Promise.all(Object.entries(loaders).map(async ([name, loader]) => [name, await run(loader, id)] as const));
	return Object.fromEntries(parts) as PageData<L>;
}
