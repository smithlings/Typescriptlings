// One object type with every field optional accepts nonsense: an SMS with no
// phone number, an email with a phone number and no address. Model each case
// as its own object and join them on a tag field:
//
//	const Shape = z.discriminatedUnion("kind", [
//		z.object({ kind: z.literal("circle"), r: z.number() }),
//		z.object({ kind: z.literal("square"), side: z.number() }),
//	]);
//
// zod reads the tag first and checks only the matching case, so errors name
// that case's fields. The inferred type is a discriminated union, which
// narrows in a switch (chapter 02).
//
// TODO:
//  1. Replace the all-optional object with a discriminated union on channel.
import { z } from "zod";

export const Notification = z.discriminatedUnion("channel", [
	z.object({ channel: z.literal("email"), to: z.email(), subject: z.string().min(1) }),
	z.object({ channel: z.literal("sms"), phone: z.string().regex(/^\+\d{8,15}$/) }),
]);
export type Notification = z.infer<typeof Notification>;

export function summary(n: Notification): string {
	switch (n.channel) {
		case "email":
			return `email to ${n.to}: ${n.subject.toUpperCase()}`;
		case "sms":
			return `sms to ${n.phone}`;
	}
}
