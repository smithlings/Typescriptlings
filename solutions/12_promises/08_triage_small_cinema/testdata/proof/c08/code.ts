interface Posters {
	addressOf(film: string): Promise<string>;
}

async function posterWall(posters: Posters, films: readonly string[]): Promise<string[]> {
	return Promise.all(films.map(posters.addressOf));
}

export { posterWall };
