// Some rules involve two fields: the end comes after the start, the password
// matches its confirmation. Each field is valid on its own, so the check goes
// on the object, with .refine:
//
//	.refine((v) => v.password === v.confirm, { message: "Passwords must match", path: ["confirm"] })
//
// Give the error a path. Without one it lands on the object as a whole, and a
// form has no field to show it next to. Put it on the field the user should
// change.
//
// A refine on an object runs only once every field passed, so it can trust
// the field types.
//
// TODO:
//  1. Attach the "end must be after start" error to endsAt.
import { z } from "zod";

export const Booking = z
	.object({
		room: z.string().min(1),
		startsAt: z.iso.datetime(),
		endsAt: z.iso.datetime(),
	})
	.refine((b) => Date.parse(b.endsAt) > Date.parse(b.startsAt), {
		message: "End must be after start",
		path: ["endsAt"],
	});

/** Error messages by field, ready to show next to each input. */
export function fieldErrors(data: unknown): Record<string, string[] | undefined> {
	const result = Booking.safeParse(data);
	return result.success ? {} : z.flattenError(result.error).fieldErrors;
}
