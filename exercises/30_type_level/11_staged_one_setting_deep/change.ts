// I AM NOT DONE

// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// "Take the settings of a shop and one change, such as "shop.hours[0].open is now 9", and refuse a
// change to a place that does not exist." The app of the shop sends the changes as JSON:
//
//	changeFromRequest(settings, request.path, request.value)
//	// the path is ["shop", "hours", 0, "open"] and the value 9, if the app does its job
//
// Settings are objects and lists inside each other, at most six steps deep. In them are texts, numbers
// and true or false, and nothing else, so no null and no Date. No field is optional, and the items
// of a list are all of one kind. In a path, a field is a text and a place in a list is a number.
//
// Done when: `changeFromRequest` passes the tests of every stage, and:
//  - `changeFromRequest` returns the changed settings. A change replaces one text, number or true/false.
//  - it throws an Error if the place does not exist in these settings, or if there is no value of the
//    same kind (text, number, true/false) there. Which words a field allows is not its job.
//  - the settings from before stay as they are. The page redraws every part that is a new object, so
//    each part without a change in it is the same object as before.
//  - your code has no `any`, no `!` and at most one `as`, inside `changeFromRequest`.
export function changeFromRequest<T>(settings: T, path: unknown, value: unknown): T {
	const copy = structuredClone(settings);
	const keys = path as string[];
	let place: Record<string, unknown> = Object(copy);
	for (const key of keys.slice(0, -1)) place = Object(place[key]);
	place[keys.at(-1) ?? ""] = value;
	return copy;
}
