// A request body that fails validation is the client's mistake, and it is
// normal: forms get submitted half-filled. The handler should answer 400 with
// every problem listed, so the client can fix them all in one go.
//
// Calling an arktype type never throws. It returns the parsed data or an
// ArkErrors, and you branch on which:
//
//	const out = Invite(body);
//	if (out instanceof type.errors) return badRequest(out.issues);
//
// Each issue has a path (["email"]), a code and a message ("must be an
// email address"). .assert() is the throwing version; keep it for data whose
// failure is a bug or should stop the program (chapter 10, exercise 05).
//
// TODO:
//  1. Call the type instead of .assert, and answer 400 with the issues.
import { type } from "arktype";

const CreateUser = type({
	email: "string.email",
	name: "string > 0",
});

export interface Reply {
	status: number;
	body: unknown;
}

export function createUser(body: unknown): Reply {
	const input = CreateUser(body);
	if (input instanceof type.errors) {
		return { status: 400, body: { errors: input.issues.map((i) => ({ path: i.path.join("."), message: i.message })) } };
	}
	return { status: 201, body: { email: input.email.toLowerCase(), name: input.name } };
}
