// At the end of the year the office of a school downloads all marks as one CSV
// file. Collecting them takes about three seconds. This is a judging exercise: once it
// passes, the runner shows you two designs of this module and asks which you would
// rather change.
//
// In June the database was locked for a minute. The office got a file with a
// header line and no marks, and sent it on to the ministry.
//
// Done when: `exportApp`, made from a `School`, answers `POST /exports/2026` with the
// file: one line for each `Mark`, and only the header line for a year without marks. Texts
// stand in quotes, and a quote inside a text is written twice.
// The file can come in the answer itself, or the answer is 202 with a `Location`,
// where GET says 202 until the file is there. If the marks cannot be read, the
// office gets a status from 500 on, at one of the two addresses, and `log` gets the
// error. Every click reads the marks anew, also after a failure or when a mark was
// corrected, and two people can ask at the same moment, for two years or for the same one.
import { Hono } from "hono";

export interface Mark {
	pupil: string;
	subject: string;
	mark: number;
}

export interface School {
	marksOf: (year: string) => Promise<Mark[]>;
	log: (error: unknown) => void;
}

const quoted = (text: string): string => `"${text.replaceAll('"', '""')}"`;

function csv(marks: readonly Mark[]): string {
	const lines = marks.map((m) => `${quoted(m.pupil)},${quoted(m.subject)},${m.mark}`);
	return ["pupil,subject,mark", ...lines].join("\n");
}

export function exportApp({ marksOf, log }: School): Hono {
	const app = new Hono();
	app.onError((error, c) => {
		log(error);
		return c.text("The marks could not be read. Please try again later.", 500);
	});
	// The part in braces is a pattern: only a year of four digits fits this path.
	app.post("/exports/:year{[0-9]{4}}", async (c) => {
		const year = c.req.param("year");
		const marks = await marksOf(year);
		return c.body(csv(marks), 200, {
			"content-type": "text/csv; charset=utf-8",
			// With this header the browser saves the answer as a file of this name.
			"content-disposition": `attachment; filename="marks-${year}.csv"`,
		});
	});
	return app;
}
