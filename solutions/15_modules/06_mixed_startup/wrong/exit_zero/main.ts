// Wrong: prints the reason, but still exits 0
// Caught by: a missing settings.json exits 1 and says why
try {
	const { listenAddress } = await import("./server.ts");
	console.log(`listening on ${listenAddress()}`);
} catch (err) {
	console.error("could not start:", err);
}
