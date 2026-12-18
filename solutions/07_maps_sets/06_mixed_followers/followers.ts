// Who should see a post: the author's followers, minus anyone who muted the
// author, grouped by the follower's notification setting. A follower who
// never chose a setting gets push.
//
// Done when: `audience` groups the followers who did not mute the author by
// their `Channel`, defaulting to "push".
export type Channel = "push" | "email" | "none";

export function audience(
	followers: ReadonlySet<string>,
	mutedBy: ReadonlySet<string>,
	settings: ReadonlyMap<string, Channel>,
): Map<Channel, string[]> {
	const reach = new Set(followers).difference(mutedBy);
	return Map.groupBy(reach, (user) => settings.get(user) ?? "push");
}
