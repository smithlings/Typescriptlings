function note<T>(time: string, what: string, value: T): string {
	return `${time}  ${what}: ${value}`;
}

const opened = note("09:02", "till", "opened");
const sold = note("09:14", "sold", 1_995);

export { opened, sold };
