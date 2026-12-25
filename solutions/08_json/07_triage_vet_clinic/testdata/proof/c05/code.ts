interface Animal {
	name: string;
	kilos: number;
}

function isAnimal(value: unknown): value is Animal {
	return typeof value === "object" && value !== null && "name" in value;
}

function tablets(body: string, kilosPerTablet: number): number | undefined {
	const animal: unknown = JSON.parse(body);
	return isAnimal(animal) ? Math.ceil(animal.kilos / kilosPerTablet) : undefined;
}

export { tablets };
