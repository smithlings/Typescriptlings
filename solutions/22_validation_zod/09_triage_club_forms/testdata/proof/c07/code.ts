import { z } from "zod";

const SignUp = z.object({
	name: z.string().trim().min(1),
	secret: z.string().trim().min(6),
});

function signUp(body: unknown, store: (name: string, secret: string) => void): void {
	const { name, secret } = SignUp.parse(body);
	store(name, secret);
}

export { signUp };
