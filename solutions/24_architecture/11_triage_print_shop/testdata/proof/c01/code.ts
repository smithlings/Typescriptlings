function loadConfig(env: Readonly<Record<string, string | undefined>>) {
	const spoolDir = env["SPOOL_DIR"];
	if (!spoolDir) throw new Error("SPOOL_DIR is not set");

	const duplex = env["DUPLEX"] ?? "true";
	return Object.freeze({ spoolDir, duplex: Boolean(duplex) });
}

export { loadConfig };
