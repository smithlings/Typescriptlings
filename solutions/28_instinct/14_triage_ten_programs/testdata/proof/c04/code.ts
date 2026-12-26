interface Archive {
	upload(show: Blob, signal: AbortSignal): Promise<string>;
	list(id: string): Promise<void>;
}

async function publish(archive: Archive, show: Blob, signal: AbortSignal): Promise<string> {
	const id = await archive.upload(show, signal);
	await archive.list(id);
	return id;
}

export { publish };
