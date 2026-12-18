// I AM NOT DONE

// A PATCH request changes only what its body mentions, so what the body
// leaves out and what it sets both carry a meaning:
//
//	{ "nickname": "ada" }   // set the nickname
//	{}                      // leave the nickname alone
//
// and the API also needs a way to say "clear it".
//
// Done when: `patchBody` sends a new nickname, sends nothing for an untouched
// one, and sends a nickname of null when the user cleared it.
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
