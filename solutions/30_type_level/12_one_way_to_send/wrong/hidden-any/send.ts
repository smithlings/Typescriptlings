// Wrong: takes its type from JSON.parse, which is any, although nobody wrote the word
// Caught by: the calls that must not compile do not
type Text = ReturnType<typeof JSON.parse>;
type Call =
	| [channel: "sms", message: { phone: Text; text: string }]
	| [channel: "mail", message: { address: Text; subject: string; text: string }]
	| [channel: "door", message: { text: string }];

export function send(...[channel, message]: Call): string {
	switch (channel) {
		case "sms":
			return `sms to ${message.phone}: ${message.text}`;
		case "mail":
			return `mail to ${message.address}, ${message.subject}: ${message.text}`;
		case "door":
			return `card: ${message.text}`;
	}
}
