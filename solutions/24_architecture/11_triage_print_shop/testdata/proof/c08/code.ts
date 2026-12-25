import { scryptSync, timingSafeEqual } from "node:crypto";

interface User {
	salt: Buffer;
	hash: Buffer;
}

async function isPassword(user: User, password: string): Promise<boolean> {
	const hash = scryptSync(password, user.salt, 64);
	return timingSafeEqual(hash, user.hash);
}

export { isPassword };
