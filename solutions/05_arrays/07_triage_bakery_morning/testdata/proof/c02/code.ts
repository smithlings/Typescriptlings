function onScreen(queue: readonly string[], ticket: string): string {
	const ahead = queue.indexOf(ticket);
	return ahead ? `${ahead} before you` : "Your turn";
}

export { onScreen };
