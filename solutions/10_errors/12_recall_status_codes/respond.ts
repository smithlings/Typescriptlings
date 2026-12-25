// The edge of an HTTP service: every error a route throws ends up here and
// becomes a response. Domain errors carry a code, and the table below says
// which status each code gets. Anything the table does not cover is a bug
// to look into: it is answered with a 500 and logged, once, with the error.
//
// Something learned in an earlier chapter is wrong in this code, and a
// newly added error code goes out with no status at all.
//
// Done when: `toResponse` answers each `AppError` code in the table with its
// status and the code as the body's error, and answers anything else, an
// `AppError` with a new code included, with a 500 that is passed to the log
// exactly once.
export class AppError extends Error {
	override name = "AppError";
	readonly code: string;

	constructor(code: string, message: string, options?: ErrorOptions) {
		super(message, options);
		this.code = code;
	}
}

export interface ErrorResponse {
	status: number;
	body: { error: string };
}

const statusByCode: ReadonlyMap<string, number> = new Map([
	["invalid_input", 400],
	["not_found", 404],
	["conflict", 409],
]);

export function toResponse(err: unknown, log: (err: unknown) => void): ErrorResponse {
	if (err instanceof AppError) {
		const status = statusByCode.get(err.code);
		if (status !== undefined) return { status, body: { error: err.code } };
	}
	log(err);
	return { status: 500, body: { error: "internal" } };
}
