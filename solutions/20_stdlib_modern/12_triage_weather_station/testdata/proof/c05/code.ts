interface Reading {
	station: string;
	at: string;
	celsius: number[];
}

function calibrated(reading: Reading, offset: number): Reading {
	const copy = structuredClone(reading);
	for (let i = 0; i < copy.celsius.length; i++) copy.celsius[i]! -= offset;
	return copy;
}

export { calibrated, type Reading };
