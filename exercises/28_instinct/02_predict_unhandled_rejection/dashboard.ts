// I AM NOT DONE

// A rejected promise must have a handler attached by the time the
// microtasks queued with it have run. If none is attached yet, Node treats
// it as unhandled, and by default an unhandled rejection ends the process,
// even when a later line would have caught it. Starting two requests at
// once is right; how you wait for them decides whether a failure is caught.
//
//	const a = fetchA();
//	const b = fetchB(); // both are now running
//
// Done when: `loadDashboard` returns the user and their invoices, and when
// either request fails it rejects with that error and nothing is reported
// as an unhandled rejection.
export interface Dashboard {
	user: string;
	invoices: string[];
}

export async function loadDashboard(fetchUser: () => Promise<string>, fetchInvoices: () => Promise<string[]>): Promise<Dashboard> {
	const user = fetchUser();
	const invoices = fetchInvoices();
	return { user: await user, invoices: await invoices };
}
