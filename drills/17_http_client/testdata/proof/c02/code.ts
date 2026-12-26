interface Song {
	id: string;
	title: string;
}

function createPlayer(fetchWords: (id: string) => Promise<string>, show: (text: string) => void) {
	let current: Song | undefined;

	async function showWords(): Promise<void> {
		if (current === undefined) return;
		const words = await fetchWords(current.id);
		show(`${current.title}\n${words}`);
	}

	return {
		async play(song: Song): Promise<void> {
			current = song;
			await showWords();
		},
	};
}

export { createPlayer };
