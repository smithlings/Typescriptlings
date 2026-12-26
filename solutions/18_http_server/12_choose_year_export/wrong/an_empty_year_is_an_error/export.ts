// Wrong: a year without marks is a fact, and the ministry wants the file
// Caught by: a year without marks is a file with its header line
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
	app.post("/exports/:year{[0-9]{4}}", async (c) => {
		const year = c.req.param("year");
		const marks = await marksOf(year);
		if (marks.length === 0) throw new Error(`no marks for ${year}`);
		return c.body(csv(marks), 200, { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="marks-${year}.csv"` });
	});
	return app;
}
