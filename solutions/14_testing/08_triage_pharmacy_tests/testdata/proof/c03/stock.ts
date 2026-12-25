export const shelfPage = (shelf: string, packs: readonly { medicine: string; pieces: number }[]): string =>
	`<h1>${shelf}</h1>${packs.map((pack) => `<p>${pack.medicine}: ${pack.pieces}</p>`).join("")}`;
