// Wrong: compares the dates as text, where .500Z comes before Z
// Caught by: a valid booking has no errors
import { z } from "zod";

export const Booking = z
	.object({
		room: z.string().min(1),
		startsAt: z.iso.datetime(),
		endsAt: z.iso.datetime(),
		guests: z.array(z.string().min(1)),
	})
	.refine((b) => Number.isNaN(Date.parse(b.startsAt)) || Number.isNaN(Date.parse(b.endsAt)) || b.endsAt > b.startsAt, {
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
