// Wrong: the text is honest, but for the browser and the script of the office it is a file
// Caught by: marks that cannot be read are not an empty year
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
		return c.text("The marks could not be read. Please try again later.");
	});
	app.post("/exports/:year{[0-9]{4}}", async (c) => {
		const year = c.req.param("year");
		const marks = await marksOf(year);
		return c.body(csv(marks), 200, { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="marks-${year}.csv"` });
	});
	return app;
}
