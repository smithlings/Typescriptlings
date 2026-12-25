const Dome = { Large: "large", Small: "small" } as const;
type Dome = (typeof Dome)[keyof typeof Dome];

function readDome(text: string): Dome {
	const known: readonly string[] = Object.values(Dome);
	if (!known.includes(text)) throw new Error(`there is no dome ${JSON.stringify(text)}`);
	return text as Dome;
}

export { Dome, readDome };
