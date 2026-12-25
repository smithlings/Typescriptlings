const TAGS = /^(\s*[\w-]+\s*,?)+$/;

function areTags(text: string): boolean {
	return TAGS.test(text);
}

export { areTags };
