type Colour = `#${string}`;

function field(name: string, colour: Colour): string {
	return `<td style="background:${colour}">${name}</td>`;
}

const page = field("Holiday", "#ffd24d") + field("Exam", "#e2574c");

export { field, page };
