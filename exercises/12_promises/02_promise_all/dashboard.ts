// I AM NOT DONE

// JavaScript runs one piece of code at a time. Each await pauses its function
// until the promise settles, and other code gets a turn. So three awaits in a
// row take the sum of the three waits. When the calls do not depend on each
// other, a dashboard that could load in 200ms takes 600ms.
//
//	const rates = await fx.rates(); // 200ms
//	const fees = await bank.fees(); // 200ms more, though it needs no rates
//
// Here the dashboard is useless without every part, so one failed request
// may fail the whole load.
//
// Done when: `loadDashboard` has all three `DashboardApi` requests started
// before waiting for any of them, and returns "<name> (<plan>): <n> unread".
// If requests fail it rejects, and leaves no rejection unhandled.
export interface DashboardApi {
	profile(userId: string): Promise<{ name: string }>;
	unread(userId: string): Promise<number>;
	plan(userId: string): Promise<string>;
}

export async function loadDashboard(api: DashboardApi, userId: string): Promise<string> {
	const profile = await api.profile(userId);
	const unread = await api.unread(userId);
	const plan = await api.plan(userId);
	return `${profile.name} (${plan}): ${unread} unread`;
}
