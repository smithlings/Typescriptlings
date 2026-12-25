// Wrong: starts all three but awaits them in turn, so an early failure of a later one is unhandled
// Caught by: when every request fails, the load rejects and no failure is left unhandled
export interface DashboardApi {
	profile(userId: string): Promise<{ name: string }>;
	unread(userId: string): Promise<number>;
	plan(userId: string): Promise<string>;
}

export async function loadDashboard(api: DashboardApi, userId: string): Promise<string> {
	const p = api.profile(userId);
	const u = api.unread(userId);
	const l = api.plan(userId);
	const profile = await p;
	const unread = await u;
	const plan = await l;
	return `${profile.name} (${plan}): ${unread} unread`;
}
