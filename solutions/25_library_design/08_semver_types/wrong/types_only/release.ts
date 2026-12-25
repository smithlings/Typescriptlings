// Wrong: looks only at the types, which allow a narrower return
// Caught by: throwInsteadOfUndefined has the right bump
export type Bump = "major" | "minor" | "patch";

export const bumps = {
	// function invoiceTotal(lines: InvoiceLine[]) -> (lines: Iterable<InvoiceLine>)
	widenParameter: "minor",
	// type InvoiceState = "draft" | "open" | "paid"  ->  ... | "refunded", returned by getInvoice()
	// Our guide tells callers to switch over the state, with a `never` check for the rest.
	addMemberToReturnedUnion: "major",
	// interface Invoice (returned by getInvoice) gains `dueDate?: string`
	addOptionalFieldToReturnedObject: "minor",
	// interface CreateInvoiceInput (passed by callers) gains a required `currency: string`
	addRequiredFieldToInput: "major",
	// function sendReminder(id: string, channel: "email" | "sms") -> channel is now "email" only
	narrowParameter: "major",
	// function onReminder(callback: (channel: "email") => void) -> callback: (channel: "email" | "post") => void
	// Callers write the callback as a function of their own: (channel: "email") => { ... }
	addMemberToCallbackParameter: "major",
	// function findInvoice(id: string): Invoice | undefined -> Invoice; it throws when there is none
	throwInsteadOfUndefined: "minor",
	// a doc comment on getInvoice is reworded; no type changes
	docCommentOnly: "patch",
} satisfies Record<string, Bump>;
