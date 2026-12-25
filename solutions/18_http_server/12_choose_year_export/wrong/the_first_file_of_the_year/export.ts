// Wrong: keeps the file of a year, so a mark that is corrected later never gets into it
// Caught by: a mark that was corrected is in the next file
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
	const jobs = new Map<string, Promise<string | undefined>>();
	const app = new Hono();
	app.post("/exports/:year{[0-9]{4}}", async (c) => {
		const year = c.req.param("year");
		const job = jobs.getOrInsertComputed(year, () =>
			marksOf(year).then(csv, (error: unknown) => {
				log(error);
				return undefined;
			}),
		);
		const file = await job;
		if (file === undefined) jobs.delete(year);
		return file === undefined ? c.text("The marks cannot be read.", 500) : c.body(file, 200, { "content-type": "text/csv; charset=utf-8" });
	});
	return app;
}
