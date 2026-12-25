// Wrong: calls the end wrong when the start is not a date
// Caught by: a start that is not a date is reported on startsAt only
import { z } from "zod";

export const Booking = z
	.object({
		room: z.string().min(1),
		startsAt: z.iso.datetime(),
		endsAt: z.iso.datetime(),
		guests: z.array(z.string().min(1)),
	})
	.refine((b) => Date.parse(b.endsAt) > Date.parse(b.startsAt), {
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
