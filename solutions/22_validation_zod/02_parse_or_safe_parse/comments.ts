// zod gives you two calls, and choosing between them is choosing who the
// failure belongs to:
//
//	Schema.parse(data)      throws a ZodError
//	Schema.safeParse(data)  returns { success: true, data } or { success: false, error }
//
// A request body is the client's mistake and part of normal use; a thrown
// error there becomes a 500 for a typo in a form. Settings read at startup
// are the operator's mistake, and the service should refuse to start.
// Wrapping one call in try/catch to get the other's behaviour works, and
// says the wrong thing to the reader.
//
// Done when: `postComment` answers 201 with the trimmed comment, or 400 with
// a body that names the bad field, without throwing; and `loadSettings`
// throws a ZodError for bad settings.
import { z } from "zod";

const Settings = z.object({
	region: z.enum(["eu", "us"]),
	maxUploadMb: z.int().positive(),
});

export function loadSettings(data: unknown): z.infer<typeof Settings> {
	return Settings.parse(data);
}

const Comment = z.object({
	postId: z.string().min(1),
	text: z.string().trim().min(1).max(500),
});

export function postComment(body: unknown): { status: number; body: unknown } {
	const result = Comment.safeParse(body);
	if (!result.success) return { status: 400, body: { error: z.prettifyError(result.error) } };
	return { status: 201, body: result.data };
}
