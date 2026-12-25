function pause(ms: number, shutdown: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(resolve, ms);
		shutdown.addEventListener(
			"abort",
			() => {
				clearTimeout(timer);
				reject(shutdown.reason);
			},
			{ once: true },
		);
	});
}

export { pause };
