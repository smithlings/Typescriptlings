// Wrong: pipes the parsed booking into the rules, so a blank room hides the other problems
// Caught by: a blank room, a wrong end and a double guest are reported together
import { z } from "zod";

const Fields = z
	.object({
		room: z.string().min(1),
		startsAt: z.iso.datetime(),
		endsAt: z.iso.datetime(),
		guests: z.array(z.string().min(1)),
	});

export const Booking = Fields.transform((b, ctx) => {
	if (Date.parse(b.endsAt) <= Date.parse(b.startsAt)) ctx.addIssue({ code: "custom", message: "End must be after start", path: ["endsAt"] });
	for (const guest of new Set(b.guests.filter((g, i) => b.guests.indexOf(g) !== i))) {
		ctx.addIssue({ code: "custom", message: `${guest} is listed twice`, path: ["guests"] });
	}
	return b;
});

/** Error messages by field, ready to show next to each input. */
export function fieldErrors(data: unknown): Record<string, string[] | undefined> {
	const result = Booking.safeParse(data);
	return result.success ? {} : z.flattenError(result.error).fieldErrors;
}
