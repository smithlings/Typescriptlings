function canBePaid(euros: number): boolean {
	return euros > 0 && euros % 0.05 === 0;
}

export { canBePaid };
