# Predict before you run

Read search.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Someone types two keys. Write down every order in which the two answers can arrive, with failures. After which of them is the page wrong today?

Four orders matter. First then second is fine. Second then first leaves the old
answer on the page, although the box says something else. If the first one fails
late, "failed" covers a good answer. If the second one fails first, the old
answer covers the failure, and nobody learns that the search is broken. So today
the page is right only when everything arrives in the order of the keys.

## What is your first idea, and which story with three keys breaks it?

Two ideas come first to most people. One is to abort the old request. It is worth
doing, but an answer that has left the server arrives all the same, so the
abort alone is no promise. The other is to compare the text of the answer with
the text in the box. That survives "k", "ka" and breaks on "k", "ka", "k": the text
is the same, and the answer is an older one. What has to be compared is the request
and not what was asked.

## Besides a newer key, what else makes an answer that is on its way worthless? What should the page show then?

Emptying the box and leaving the page. Neither of them sends a request, so a plan
that says "the newest request wins" forgets them: the request from before is still
the newest. The empty box has to stay empty, and a closed page must not be touched.
It helps to say it the other way round: there is at most one request that
somebody waits for, and sometimes there is none.

## Ready? Write yes below once your answers are final.

yes
