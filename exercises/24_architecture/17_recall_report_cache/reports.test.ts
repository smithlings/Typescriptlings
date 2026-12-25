import assert from "node:assert/strict";
import { test } from "node:test";
import { type Report, type ReportQuery, type ReportRepository, ReportService } from "./reports.ts";

function counting(): ReportRepository & { calls: ReportQuery[] } {
	const calls: ReportQuery[] = [];
	return {
		calls,
		monthlySales: async (query) => {
			calls.push(query);
			const report: Report = { ...query, totalCents: calls.length * 1000 };
			return report;
		},
	};
}

test("a report is built by the repository", async () => {
	const repo = counting();
	const service = new ReportService(repo);
	assert.deepEqual(await service.monthly({ tenantId: "acme", month: "2026-03" }), { tenantId: "acme", month: "2026-03", totalCents: 1000 });
});

test("the same report asked for twice, as two page loads ask, is built once", async () => {
	const repo = counting();
	const service = new ReportService(repo);
	await service.monthly({ tenantId: "acme", month: "2026-03" });
	const second = await service.monthly({ tenantId: "acme", month: "2026-03" });
	assert.equal(repo.calls.length, 1, `the repository ran the slow query ${repo.calls.length} times for one report`);
	assert.equal(second.totalCents, 1000);
});

test("different tenants and months are different reports", async () => {
	const repo = counting();
	const service = new ReportService(repo);
	await service.monthly({ tenantId: "acme", month: "2026-03" });
	await service.monthly({ tenantId: "acme", month: "2026-04" });
	await service.monthly({ tenantId: "globex", month: "2026-03" });
	assert.equal(repo.calls.length, 3);
});
