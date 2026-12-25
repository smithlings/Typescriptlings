type Load = (kind: "photos" | "schools", house: string) => Promise<string[]>;

async function housePage(load: Load, house: string): Promise<string> {
	const photosLoading = load("photos", house);
	const schoolsLoading = load("schools", house);
	const photos = await photosLoading;
	const schools = await schoolsLoading;
	return `${photos.length} photos, schools nearby: ${schools.join(", ") || "none found"}`;
}

export { housePage };
