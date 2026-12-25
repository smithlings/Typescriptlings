// Sound: answers at once and makes the file in a job with an address of its own. No connection has to stay open, but the server has to remember the jobs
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

type Job = { state: "working" } | { state: "done"; file: string } | { state: "failed" };
export function exportApp({ marksOf, log }: School): Hono {
	const jobs = new Map<string, Job>();
	const app = new Hono();
	app.post("/exports/:year{[0-9]{4}}", (c) => {
		const id = crypto.randomUUID();
		jobs.set(id, { state: "working" });
		marksOf(c.req.param("year")).then(
			(marks) => jobs.set(id, { state: "done", file: csv(marks) }),
			(error: unknown) => {
				log(error);
				jobs.set(id, { state: "failed" });
			},
		);
		return c.body(null, 202, { location: `/files/${id}` });
	});
	app.get("/files/:id", (c) => {
		const job = jobs.get(c.req.param("id"));
		if (job === undefined) return c.text("no such export", 404);
		if (job.state === "working") return c.body(null, 202, { location: c.req.path });
		if (job.state === "failed") return c.text("The marks cannot be read.", 500);
		return c.body(job.file, 200, { "content-type": "text/csv; charset=utf-8" });
	});
	return app;
}
