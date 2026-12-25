// One object type with every field optional accepts nonsense: an SMS with no
// phone number, an email with a phone number and no address. The type that
// comes out is just as loose, so code that reads n.subject has to cope with
// undefined even for an email.
//
// zod can join several object schemas on a tag field:
//
//	const circle = z.object({ kind: z.literal("circle"), radius: z.number() });
//	const Shape = z.discriminatedUnion("kind", [circle, square]);
//
// It reads the tag first and checks only the matching case, so errors name
// that case's fields. The inferred type is a discriminated union, which
// narrows in a switch (chapter 02).
//
// Done when: `Notification` accepts an email with to and subject and an SMS
// with a phone, refuses each case without its own fields, and `summary`
// describes each case from its own fields.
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
