interface Ward {
	date: string;
	kilos: Map<string, number>;
}

function handover(ward: Ward): string {
	return JSON.stringify(ward, null, 2);
}

export { handover };
