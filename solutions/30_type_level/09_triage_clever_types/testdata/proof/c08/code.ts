type Names<List extends string> = List extends `${infer Name}, ${infer Rest}` ? Name | Names<Rest> : List;
type Row<Sql extends string> = Sql extends `SELECT ${infer List} FROM ${string}` ? Record<Names<List>, string> : never;

type Run = (sql: string) => unknown[];

function rows<Sql extends string>(run: Run, sql: Sql): Row<Sql>[] {
	return run(sql) as Row<Sql>[];
}

function shelfLabels(run: Run): string[] {
	return rows(run, "SELECT title, shelf FROM books").map((row) => row.title + " " + row.shelf.toUpperCase());
}

export { rows, shelfLabels };
