function minutesOfDay(text: string): number | undefined {
	const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text);
	if (match === null) return undefined;
	return Number(match[1]) * 60 + Number(match[2]);
}

export { minutesOfDay };
