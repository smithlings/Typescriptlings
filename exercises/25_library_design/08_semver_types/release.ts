// I AM NOT DONE

// Semantic versioning tells callers what a release does to their code. For a
// TypeScript library that includes the compile, even if nothing changes at
// runtime. The direction decides: what you accept may get wider, because old
// arguments still fit. What you return may get narrower, because old handling
// still covers it.
//
//	v1: function parse(s: string): Result
//	v2: function parse(s: string | Buffer): Result   // minor: accepts more
//
//  - Major: a caller's correct code can stop compiling or behave differently.
//  - Minor: nobody breaks, and callers can do something new.
//  - Patch: nobody breaks, and there is nothing new.
//
// A caller calls the functions and uses the results; code that mocks our
// functions or extends our types does not count. The answers are hashes, so
// a failing test names the entry and not the reason.
//
// Done when: every entry in `bumps` has the right one of the three.
export type Bump = "major" | "minor" | "patch";

export const bumps = {
	// function invoiceTotal(lines: InvoiceLine[]) -> (lines: Iterable<InvoiceLine>)
	widenParameter: "major",
	// type InvoiceState = "draft" | "open" | "paid"  ->  ... | "refunded", returned by getInvoice()
	// Our guide tells callers to switch over the state, with a `never` check for the rest.
	addMemberToReturnedUnion: "minor",
	// interface Invoice (returned by getInvoice) gains `dueDate?: string`
	addOptionalFieldToReturnedObject: "major",
	// interface CreateInvoiceInput (passed by callers) gains a required `currency: string`
	addRequiredFieldToInput: "major",
	// function sendReminder(id: string, channel: "email" | "sms") -> channel is now "email" only
	narrowParameter: "major",
	// function onReminder(callback: (channel: "email") => void) -> callback: (channel: "email" | "post") => void
	// Callers write the callback as a function of their own: (channel: "email") => { ... }
	addMemberToCallbackParameter: "minor",
	// function findInvoice(id: string): Invoice | undefined -> Invoice; it throws when there is none
	throwInsteadOfUndefined: "patch",
	// a doc comment on getInvoice is reworded; no type changes
	docCommentOnly: "patch",
} satisfies Record<string, Bump>;
