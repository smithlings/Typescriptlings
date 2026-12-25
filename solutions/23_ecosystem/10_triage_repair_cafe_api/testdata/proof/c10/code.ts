interface Signup {
	item: string;
}

async function signUp(signup: Signup, send: (body: Signup) => Promise<number>): Promise<number> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await send(signup);
		} catch (error) {
			if (attempt === 3) throw error;
		}
	}
}

export { signUp };
