interface Label {
	widthMm: number;
	letters: number;
}

const standard: Label = { widthMm: 40, letters: 12 };

function withDefaults<T extends object>(defaults: T, own: Partial<T>): T {
	return { ...defaults, ...own };
}

function labelFor(own: Partial<Label>): Label {
	return withDefaults(standard, own);
}

export { labelFor };
