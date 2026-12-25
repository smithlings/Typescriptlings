type Answers<T> = T extends string | number ? T[] : never;

function show(answers: Answers<string | number>): string {
	return answers.join(" / ");
}

const children = show([1, 4]);
const pets = show(["dog", "cat"]);

export { children, pets, show };
