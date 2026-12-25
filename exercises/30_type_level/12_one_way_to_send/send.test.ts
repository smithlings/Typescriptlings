import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes, type Caller } from "../../../runner/types.ts";
import { send } from "./send.ts";

const head = 'import { send } from "./send.ts";\ndeclare const late: boolean;\n';
const accepts = (code: string): Caller => ({ accepts: head + code });
const refuses = (code: string, why: string): Caller => ({ refuses: head + code, at: code, why });

test("the calls that should compile do", () =>
	assertCallers(import.meta.dirname, [
		accepts('send("sms", { phone: "0151 234", text: "At noon" });'),
		accepts('send("mail", { address: "ada@example.com", subject: "Parcel", text: "Noon" });'),
		accepts('send("door", { text: "It is next door" });'),
	]));

test("the calls that must not compile do not", () =>
	assertCallers(import.meta.dirname, [
		refuses('send("sms", { address: "ada@example.com", text: "At noon" });', "A text message needs a phone number."),
		refuses('send("mail", { address: "ada@example.com", text: "At noon" });', "The mail has no subject."),
		refuses('send("door", { phone: "0151 234", text: "It is next door" });', "Nobody calls the number of a card at the door."),
		refuses('send("fax", { text: "At noon" });', "There is no fax."),
		refuses('send("mail", { subject: "Parcel", text: "Noon" });', "This is the mail to undefined."),
		refuses('send("sms", { text: "Noon" });', "Nobody knows which phone this goes to."),
		refuses('send("mail", { address: undefined, subject: "Parcel", text: "Noon" });', "This is the mail to undefined again."),
		refuses('send("sms", { phone: undefined, text: "Noon" });', "Nobody has the phone number undefined."),
		refuses('send("mail", { address: 7, subject: "Parcel", text: "Noon" });', "7 is not an address."),
		refuses('send("mail", { address: "ada@example.com", subject: 7, text: "Noon" });', "7 is not a subject."),
		refuses('send("sms", { phone: 7, text: "Noon" });', "7 is not a phone number."),
		refuses('send(late ? "sms" : "mail", { phone: "0151 234", text: "Noon" });', "When late is false, this is a mail without an address."),
	]));

test("the texts are the same as before", () => {
	assert.equal(send("sms", { phone: "0171 9", text: "Now" }), "sms to 0171 9: Now");
	assert.equal(send("mail", { address: "bo@example.com", subject: "Box", text: "Now" }), "mail to bo@example.com, Box: Now");
	assert.equal(send("door", { text: "Come in" }), "card: Come in");
});

test("nothing silences the compiler", () => assertNoEscapes(import.meta.dirname, { why: "a mail to nobody would get through again" }));
