// Wrong: exits 1 without saying what is wrong
// Caught by: a port that is text exits 1 and says why
try {
	const { listenAddress } = await import("./server.ts");
	console.log(`listening on ${listenAddress()}`);
} catch {
	console.error("could not start, check the settings");
	process.exitCode = 1;
}
