try {
	const { listenAddress } = await import("./server.ts");
	console.log(`listening on ${listenAddress()}`);
} catch (err) {
	console.error("could not start:", err);
	process.exitCode = 1;
}
