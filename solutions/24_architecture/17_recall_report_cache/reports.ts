// Many companies use this program, and each of them is called a tenant. The
// dashboard asks ReportService for a tenant's monthly sales report. The
// query behind it is slow, so the service keeps each report in memory once
// built, and the repository underneath is only asked for a report the
// service has not seen. Layers, injection and errors are all where they
// belong.
//
// The database team says the slow query runs on every page load, as if
// there were no cache. An idea from an earlier chapter is wrong in this code.
//
// Done when: `ReportService` returns the `Report` from its `ReportRepository`
// for a `ReportQuery`, and asks the repository only once for queries with the
// same tenant and month, however the query object was built.
export interface ReportQuery {
	tenantId: string;
	month: string; // "2026-03"
}

export interface Report {
	tenantId: string;
	month: string;
	totalCents: number;
}

export interface ReportRepository {
	monthlySales(query: ReportQuery): Promise<Report>;
}

export class ReportService {
	readonly #repo: ReportRepository;
	readonly #cache = new Map<string, Report>();

	constructor(repo: ReportRepository) {
		this.#repo = repo;
	}

	async monthly(query: ReportQuery): Promise<Report> {
		const key = `${query.tenantId}:${query.month}`;
		const cached = this.#cache.get(key);
		if (cached !== undefined) return cached;
		const report = await this.#repo.monthlySales(query);
		this.#cache.set(key, report);
		return report;
	}
}
