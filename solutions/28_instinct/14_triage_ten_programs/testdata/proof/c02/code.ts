interface Greenhouse {
	onDuty: string | null;
}

type Send = (name: string, text: string) => Promise<void>;

async function warn(house: Greenhouse, measure: () => Promise<number>, send: Send): Promise<void> {
	const { onDuty } = house;
	if (onDuty === null) return;
	await send(onDuty, "Frost! Please come.");
	const degrees = await measure();
	await send(onDuty, `It is ${degrees} degrees now.`);
}

export { warn };
