import type { TeamRepository } from "./repository.ts";

export class TeamService {
	readonly #repo: TeamRepository;

	constructor(repo: TeamRepository) {
		this.#repo = repo;
	}

	/** Nothing to catch here: a conflict or an outage is not the service's to fix. */
	async create(slug: string): Promise<{ slug: string }> {
		await this.#repo.insert(slug);
		return { slug };
	}
}
