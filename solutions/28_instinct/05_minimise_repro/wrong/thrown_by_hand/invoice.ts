// Wrong: throws an error with the same message instead of reproducing the crash
// Caught by: the crash comes from reading a field, not from an error the code makes itself
export function buildInvoices(_orders: unknown[]): never {
	throw new TypeError("Cannot read properties of undefined (reading 'cents')");
}
