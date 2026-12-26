// A furniture shop has two programs in one repository. card.ts is part of the website
// and makes a card for each article. label.ts is part of the program in the depot and
// prints a label for each parcel.
//
// Both have room for 24 characters. The website cuts a long name after a whole
// word. The depot cuts wherever the room ends: "Garden chair with arms, green"
// becomes "Garden chair with arms, ", and nobody sees that something is missing. So
// the depot wants labels that end like the cards.
//
// This is a judging exercise. You decide where the rule lives. Once the tests
// pass, the runner shows you two designs and asks which you would rather keep.
//
// Done when: `cardTitle` and `labelText` give the same result for every name today:
//  - a name of up to 24 characters stays exactly as it is.
//  - a longer one is cut after the last whole word that fits, and ends with "…". With
//    the "…" it has 24 characters at most.
//  - if the first word alone is too long, 23 characters of it stay.
const ROOM = 24;

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	if (name.length <= ROOM) return name;
	const start = name.slice(0, ROOM - 1);
	const end = name[ROOM - 1] === " " ? start.length : start.lastIndexOf(" ");
	return `${end > 0 ? start.slice(0, end) : start}…`;
}
