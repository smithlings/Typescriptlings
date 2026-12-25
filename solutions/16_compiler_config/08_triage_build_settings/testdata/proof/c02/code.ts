async function sendCommand(send: () => Promise<boolean>, env: NodeJS.ProcessEnv): Promise<boolean> {
	const retries = Number(env.RETRIES ?? 3);
	for (let attempt = 0; attempt <= retries; attempt++) {
		if (await send()) return true;
	}
	return false;
}

export { sendCommand };
