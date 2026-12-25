interface Picture {
	width: number;
	height: number;
	grey: Uint8Array;
}

function shrink(photo: Picture, factor: number): Picture {
	const width = Math.floor(photo.width / factor);
	const height = Math.floor(photo.height / factor);
	const grey = new Uint8Array(width * height);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			grey[y * width + x] = photo.grey[y * factor * photo.width + x * factor]!;
		}
	}
	return { width, height, grey };
}

export { shrink };
