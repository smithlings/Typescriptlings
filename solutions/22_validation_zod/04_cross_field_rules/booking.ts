// Some rules involve two fields: the end comes after the start, the password
// matches its confirmation. Each field is valid on its own, so the check goes
// on the object, with .refine:
//
//	.refine((v) => v.min <= v.max, { message: "Min must not exceed max" })
//
// A form shows each error next to an input. An error that belongs to no
// field has nowhere to go, and the user sees a red banner and no idea which
// input to change.
//
// A refine on an object runs only once every field passed, so it can trust
// the field types.
//
// Done when: `fieldErrors` returns {} for a valid booking, and for an end
// before the start returns the message "End must be after start" under
// endsAt.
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
