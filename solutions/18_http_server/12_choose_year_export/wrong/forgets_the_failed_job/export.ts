// Wrong: the job failed, and its address says for ever that the file is not ready yet
// Caught by: marks that cannot be read are not an empty year
import { randomUUID } from "node:crypto";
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

/** One file, from the click until the office has it. */
interface Job {
	year: string;
	state: "working" | "done" | "failed";
	file: string;
}

export function exportApp({ marksOf, log }: School): Hono {
	const app = new Hono();
	const jobs = new Map<string, Job>();

	async function work(job: Job): Promise<void> {
		try {
			job.file = csv(await marksOf(job.year));
			job.state = "done";
		} catch (error) {
			log(error);
		}
	}

	app.post("/exports/:year{[0-9]{4}}", (c) => {
		const id = randomUUID();
		const job: Job = { year: c.req.param("year"), state: "working", file: "" };
		jobs.set(id, job);
		void work(job);
		return c.text("The file is being made.", 202, { location: `/exports/files/${id}` });
	});

	app.get("/exports/files/:id", (c) => {
		const job = jobs.get(c.req.param("id"));
		if (job === undefined) return c.text("There is no such file.", 404);
		if (job.state === "working") return c.text("The file is not ready yet.", 202, { "retry-after": "2" });
		if (job.state === "failed") return c.text("The marks could not be read. Please try again later.", 500);
		const { file, year } = job;
		return c.body(file, 200, { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="marks-${year}.csv"` });
	});
	return app;
}
