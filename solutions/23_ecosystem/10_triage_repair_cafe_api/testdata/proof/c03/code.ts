import Type from "typebox";
import Schema from "typebox/schema";

const hour = Type.Integer({ minimum: 9, maximum: 18 });
const Booking = Type.Object({ from: hour, until: hour });
const validator = Schema.Compile(Booking);

function book(body: unknown): { status: number; text: string } {
	if (!validator.Check(body)) return { status: 400, text: "not a booking" };
	if (body.until <= body.from) return { status: 400, text: "until has to be after from" };
	return { status: 201, text: "booked" };
}

function printed(): string {
	return JSON.stringify(Booking);
}

export { book, printed };
