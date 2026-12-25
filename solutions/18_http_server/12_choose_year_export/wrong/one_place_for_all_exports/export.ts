// Wrong: there is one place for the finished file, so two offices at once get the file of the last one
// Caught by: two people who ask for two years at once get their own file each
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
	let job: string | "working" | Error = "working";
	const app = new Hono();
	app.post("/exports/:year{[0-9]{4}}", (c) => {
		job = "working";
		marksOf(c.req.param("year")).then(
			(marks) => {
				job = csv(marks);
			},
			(error: unknown) => {
				log(error);
				job = new Error("failed");
			},
		);
		return c.body(null, 202, { location: "/file" });
	});
	app.get("/file", (c) => {
		if (job === "working") return c.body(null, 202);
		if (typeof job !== "string") return c.text("The marks cannot be read.", 500);
		return c.body(job, 200, { "content-type": "text/csv; charset=utf-8" });
	});
	return app;
}
