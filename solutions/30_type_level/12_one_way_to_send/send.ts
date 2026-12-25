// A parcel service tells people when their parcel comes: with a text message, with a mail, or with
// a card at the door. All of it goes through `send`, and it lets every mistake through. Last week
// 300 mails went to the address "undefined". The team wrote down how the calls should be:
//
//	send("sms", { phone: "0151 234", text: "At noon" });                          // compiles
//	send("mail", { address: "ada@example.com", subject: "Parcel", text: "Noon" }); // compiles
//	send("door", { text: "It is next door" });                                    // compiles
//
//	send("sms", { address: "ada@example.com", text: "At noon" });           // must not compile
//	send("mail", { address: "ada@example.com", text: "At noon" });          // must not compile
//	send("door", { phone: "0151 234", text: "It is next door" });           // must not compile
//	send("fax", { text: "At noon" });                                       // must not compile
//	send("mail", { subject: "Parcel", text: "Noon" });                      // must not compile
//	send("sms", { text: "Noon" });                                          // must not compile
//	send("mail", { address: undefined, subject: "Parcel", text: "Noon" });  // must not compile
//	send("sms", { phone: undefined, text: "Noon" });                        // must not compile
//	send("mail", { address: 7, subject: "Parcel", text: "Noon" });          // must not compile
//	send("mail", { address: "ada@example.com", subject: 7, text: "Noon" }); // must not compile
//	send("sms", { phone: 7, text: "Noon" });                                // must not compile
//	send(late ? "sms" : "mail", { phone: "0151 234", text: "Noon" });       // must not compile
//
// Done when: `send` accepts and refuses these calls, with any other text in place of ours, and
// returns the same texts as now. Your code has no `any`, no `as` and no `!`.

/** Returns the line for the list of what was sent. */
export function send(channel: "sms", message: { phone: string; text: string }): string;
export function send(channel: "mail", message: { address: string; subject: string; text: string }): string;
export function send(channel: "door", message: { text: string }): string;
export function send(
	channel: "sms" | "mail" | "door",
	message: { text: string; phone?: string; address?: string; subject?: string },
): string {
	switch (channel) {
		case "sms":
			return `sms to ${message.phone}: ${message.text}`;
		case "mail":
			return `mail to ${message.address}, ${message.subject}: ${message.text}`;
		case "door":
			return `card: ${message.text}`;
	}
}
