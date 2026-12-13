// Who should see a post: the author's followers, minus anyone who muted the
// author, grouped by the follower's notification setting.
//
// TODO:
//  1. Use Set difference for the muted users (03).
//  2. Group with Map.groupBy (04), reading settings from a Map with a
//     default of "push" for users who never chose (02).
export type Channel = "push" | "email" | "none";

export function audience(
	followers: ReadonlySet<string>,
	mutedBy: ReadonlySet<string>,
	settings: ReadonlyMap<string, Channel>,
): Map<Channel, string[]> {
	const reach = new Set(followers).difference(mutedBy);
	return Map.groupBy(reach, (user) => settings.get(user) ?? "push");
}
