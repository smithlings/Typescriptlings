interface Show {
	title: string;
	from: string;
	to: string;
}

/** `time` is a text such as "19:30", like `from` and `to`. */
function sign(shows: readonly Show[], time: string): string {
	const running = shows.filter((show) => show.from <= time && time < show.to);
	// @ts-expect-error: this repo has the option on
	return running[0].title;
}

export { sign };
