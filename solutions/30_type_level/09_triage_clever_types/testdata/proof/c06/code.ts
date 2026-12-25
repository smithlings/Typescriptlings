async function lessons(day: string) {
	return { day, lessons: [{ name: "Crawl", free: 3 }] };
}

type Answer = Awaited<ReturnType<typeof lessons>>;

async function freePlaces(load: (path: string) => Promise<Response>): Promise<number> {
	const answer = (await (await load("/lessons?day=monday")).json()) as Answer;
	return answer.lessons.reduce((sum, lesson) => sum + lesson.free, 0);
}

export { type Answer, freePlaces, lessons };
