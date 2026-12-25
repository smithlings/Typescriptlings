// tablet/clock.js
/**
 * @param {string} from
 * @param {string} [title]
 */
function nextShow(from, title) {
	title ??= "A surprise";
	return `${from} ${title}`;
}
