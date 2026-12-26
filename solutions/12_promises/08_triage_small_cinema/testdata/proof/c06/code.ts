interface Hall {
	film: { title: string } | null;
}

async function startShow(hall: Hall, warmUp: () => Promise<void>): Promise<string> {
	if (hall.film === null) return "No show tonight";
	await warmUp();
	return `Now showing: ${hall.film.title}`;
}

export { startShow, type Hall };
