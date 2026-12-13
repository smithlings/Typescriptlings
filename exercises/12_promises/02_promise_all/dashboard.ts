// I AM NOT DONE

// Each await pauses until its promise settles, so three awaits in a row take
// the sum of the three waits. When the calls do not depend on each other,
// start them all, then wait for all of them:
//
//	const [user, orders] = await Promise.all([api.user(id), api.orders(id)]);
//
// Promise.all rejects as soon as one rejects. Use it when the result is
// useless without every part, as on this dashboard.
//
// TODO:
//  1. Start the three requests together and await them with Promise.all.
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
