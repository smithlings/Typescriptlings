import { randomUUID } from "node:crypto";
import { Hono } from "hono";

export interface Mark {
	pupil: string;
	subject: string;
	mark: number;
}

/** A store that all servers read and write. */
export interface Shared {
	get: (key: string) => Promise<string | undefined>;
	set: (key: string, value: string) => Promise<void>;
}

export interface School {
	marksOf: (year: string) => Promise<Mark[]>;
	shared: Shared;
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

export function exportApp({ marksOf, shared, log }: School): Hono {
	const app = new Hono();
	const save = (id: string, job: Job): Promise<void> => shared.set(`export:${id}`, JSON.stringify(job));

	async function work(id: string, job: Job): Promise<void> {
		try {
			job.file = csv(await marksOf(job.year));
			job.state = "done";
		} catch (error) {
			log(error);
			job.state = "failed";
		}
		await save(id, job).catch(log);
	}

	// The part in braces is a pattern: only a year of four digits fits this path.
	app.post("/exports/:year{[0-9]{4}}", async (c) => {
		const id = randomUUID();
		const job: Job = { year: c.req.param("year"), state: "working", file: "" };
		await save(id, job);
		void work(id, job);
		return c.text("The file is being made.", 202, { location: `/exports/files/${id}` });
	});

	app.get("/exports/files/:id", async (c) => {
		const saved = await shared.get(`export:${c.req.param("id")}`);
		if (saved === undefined) return c.text("There is no such file.", 404);
		const job = JSON.parse(saved) as Job;
		if (job.state === "working") return c.text("The file is not ready yet.", 202, { "retry-after": "2" });
		if (job.state === "failed") return c.text("The marks could not be read. Please try again later.", 500);
		const { file, year } = job;
		return c.body(file, 200, {
			"content-type": "text/csv; charset=utf-8",
			// With this header the browser saves the answer as a file of this name.
			"content-disposition": `attachment; filename="marks-${year}.csv"`,
		});
	});
	return app;
}
