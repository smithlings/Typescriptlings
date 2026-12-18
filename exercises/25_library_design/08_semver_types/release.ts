// I AM NOT DONE

// Semantic versioning promises callers that a minor or patch release will
// not break them. For a TypeScript library, "break" includes the compile:
// a change that makes a caller's code stop type-checking is a major release,
// even if nothing changes at runtime. The direction decides it. What you
// accept may get wider (callers' old arguments still fit). What you return
// may get narrower (callers' old handling still covers it). The reverse of
// either breaks someone.
//
//	v1: function parse(s: string): Result
//	v2: function parse(s: string | Buffer): Result   // minor: accepts more
//
// Each entry below is one change to the public types of an invoicing
// library, between 2.3.0 and its next release.
//
// Done when: every entry in `bumps` names the smallest release that does not
// break a caller who wrote correct code against 2.3.0.
export type Bump = "major" | "minor" | "patch";

export const bumps = {
	// function invoiceTotal(lines: InvoiceLine[]) -> (lines: Iterable<InvoiceLine>)
	widenParameter: "major",
	// type InvoiceState = "draft" | "open" | "paid"  ->  ... | "refunded", returned by getInvoice()
	addMemberToReturnedUnion: "minor",
	// interface Invoice (returned by getInvoice) gains `dueDate?: string`
	addOptionalFieldToReturnedObject: "major",
	// interface CreateInvoiceInput (passed by callers) gains a required `currency: string`
	addRequiredFieldToInput: "major",
	// function sendReminder(id: string, channel: "email" | "sms") -> channel is now "email" only
	narrowParameter: "major",
	// a doc comment on getInvoice is reworded; no type changes
	docCommentOnly: "patch",
} satisfies Record<string, Bump>;
