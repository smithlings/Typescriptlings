interface Account {
	id: string;
	cents: number;
}

interface Accounts {
	load(id: string): Promise<Account>;
	save(account: Account): Promise<void>;
}

function charge(account: Account, cents: number): Account {
	if (account.cents < cents) throw new Error("not enough money in the account");
	return { ...account, cents: account.cents - cents };
}

async function pay(accounts: Accounts, id: string, cents: number): Promise<void> {
	const account = await accounts.load(id);
	await accounts.save(charge(account, cents));
}

export { pay, charge };
