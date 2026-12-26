// Wrong: reports double guests with a single refine, without their names
// Caught by: each guest who is listed twice is reported by name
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
	.refine((b) => new Set(b.guests).size === b.guests.length, {
		message: "A guest is listed twice",
		path: ["guests"],
	});

/** Error messages by field, ready to show next to each input. */
export function fieldErrors(data: unknown): Record<string, string[] | undefined> {
	const result = Booking.safeParse(data);
	return result.success ? {} : z.flattenError(result.error).fieldErrors;
}
