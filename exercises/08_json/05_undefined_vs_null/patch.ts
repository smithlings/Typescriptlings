// I AM NOT DONE

// JSON.stringify drops object fields whose value is undefined, and JSON has
// no undefined at all. null survives. In a PATCH request that difference has a
// meaning:
//
//	{ "nickname": null }   // clear the nickname
//	{}                     // leave the nickname alone
//
// So use null for "set to empty" and leave the key out for "no change", and
// do not use undefined to mean anything on the wire.
//
// TODO:
//  1. Send null when the user cleared the nickname, so the server sees it.
export interface ProfileForm {
	nickname: string;
	/** The user pressed "clear" on the nickname field. */
	nicknameCleared: boolean;
}

export function patchBody(form: ProfileForm): string {
	const body: { nickname?: string | undefined } = {};
	if (form.nicknameCleared) body.nickname = undefined;
	else if (form.nickname !== "") body.nickname = form.nickname;
	return JSON.stringify(body);
}
