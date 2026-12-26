interface Settings {
	readonly server: string;
	readonly proxy: { host: string; port: number } | undefined;
}

async function upload(
	settings: Settings,
	retry: <T>(attempt: () => Promise<T>) => Promise<T>,
	send: (host: string, port: number) => Promise<string>,
): Promise<string> {
	if (settings.proxy === undefined) return retry(() => send(settings.server, 443));
	return retry(() => send(settings.proxy!.host, settings.proxy!.port));
}

export { upload };
