// zod gives you two calls, and choosing between them is choosing who the
// failure belongs to:
//
//	Schema.parse(data)      throws a ZodError
//	Schema.safeParse(data)  returns { success: true, data } or { success: false, error }
//
// A request body is the client's mistake and part of normal use: safeParse,
// and answer 400. Settings read at startup are the operator's mistake: parse,
// and let the service refuse to start. Wrapping parse in try/catch to get a
// 400 works, but it is safeParse with extra steps.
//
// TODO:
//  1. Answer a bad comment with 400 and the problems, using safeParse.
//  2. Leave loadSettings throwing.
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
