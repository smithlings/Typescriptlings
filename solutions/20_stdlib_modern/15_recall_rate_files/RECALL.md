12_promises/04_return_await

In chapter 12 the `try` held a single download. Here it stands in a loop, and the
code reads like a list of attempts, so you look at the order of the files and at the check of the
rates. Both are right. The sorting is needed, too: Node does not promise the order in which `readdir` gives the names. The `catch` even writes down the cause, but it never gets a turn.

A `return` of a promise is usually fine without `await`. Inside a `try` it is not,
because there somebody is waiting for the failure.
