try {
	const { listenAddress } = await import("./server.ts");
	console.log(`listening on ${listenAddress()}`);
} catch {
	console.log("could not start, check the settings");
}
