// Sound: sends the file as the answer to the click. There is nothing to remember between two requests, as long as everybody can wait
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
	app.post("/exports/:year{[0-9]{4}}", async (c) =>
		c.body(csv(await marksOf(c.req.param("year"))), 200, { "content-type": "text/csv; charset=utf-8" }),
	);
	app.onError((error, c) => {
		log(error);
		return c.text("The marks cannot be read.", 503);
	});
	return app;
}
