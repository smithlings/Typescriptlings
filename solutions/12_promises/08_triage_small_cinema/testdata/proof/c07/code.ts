interface Api {
	freeSeats(film: string): Promise<number>;
	title(film: string): Promise<string>;
}

async function filmPage(api: Api, film: string): Promise<string> {
	const seats = api.freeSeats(film);
	const title = await api.title(film);
	return `${title}: ${await seats} seats left`;
}

export { filmPage };
