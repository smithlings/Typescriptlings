// Some rules involve more than one field, or more than one item in a list.
// Each value is fine on its own, so the check goes on the object. .refine
// reports one error per rule; .superRefine can report as many as it finds:
//
//	.refine((v) => v.min <= v.max, { message: "Min must not exceed max" })
//	.superRefine((v, ctx) => {
//		for (const m of missing(v)) ctx.addIssue({ code: "custom", message: m });
//	})
//
// A form shows each error next to an input. An error that belongs to no
// field has nowhere to go, and the user sees a red banner.
//
// These checks are skipped when a field has the wrong type. They still run
// when a field fails a rule such as .min(1) or a date format.
//
// Done when: `fieldErrors` reports all problems together, {} for none:
//  - "End must be after start" under endsAt, for an end at or before the start,
//    and nothing about the order when either is not a date.
//  - "ada is listed twice" under guests, once for each guest who is.
import { z } from "zod";

export const Booking = z
	.object({
		room: z.string().min(1),
		startsAt: z.iso.datetime(),
		endsAt: z.iso.datetime(),
		guests: z.array(z.string().min(1)),
	})
	.refine((b) => !(Date.parse(b.endsAt) <= Date.parse(b.startsAt)), {
		// Written as "not at or before" because every comparison with an invalid date is false.
		message: "End must be after start",
		path: ["endsAt"],
	})
	.superRefine((b, ctx) => {
		const twice = new Set(b.guests.filter((guest, i) => b.guests.indexOf(guest) !== i));
		for (const guest of twice) ctx.addIssue({ code: "custom", message: `${guest} is listed twice`, path: ["guests"] });
	});

/** Error messages by field, ready to show next to each input. */
export function fieldErrors(data: unknown): Record<string, string[] | undefined> {
	const result = Booking.safeParse(data);
	return result.success ? {} : z.flattenError(result.error).fieldErrors;
}
