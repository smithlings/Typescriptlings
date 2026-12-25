interface Player {
	name: string;
	points: number;
}

function prizes(players: Player[]): string[] {
	const [first, second, third] = players.sort((a, b) => b.points - a.points);
	return [first, second, third].flatMap((player) => (player ? [player.name] : []));
}

export { prizes };
