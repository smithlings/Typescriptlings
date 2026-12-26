# Predict before you run

Read subtitles.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## A speaker says three sentences. What has to be true at the moment when line 3 appears? And what must it not wait for?

Its own translation is there, or has failed, and lines 1 and 2 are on the screen.
Those are the only two conditions. It must not wait for sentence 4 or for the end of the
talk, and the request for it must not wait for anything at all. So asking and showing
are two jobs: the first starts at once, and only the second one stands in a line.

## What is your first idea, and which order of the three answers breaks it?

Two ideas come first. "Show it when it is there" breaks as soon as answer 2 arrives before
answer 1. "Wait for one, then ask for the next" keeps the order, but three slow sentences then
need nine seconds instead of three, and the subtitles fall behind for the rest of the talk.
`Promise.all` from exercise 02 does both things right and shows nothing until the last sentence.
A line can wait for the line before it instead of the whole list.

## Sentence 2 fails while sentence 1 is still on its way. Who hears of the failure at that moment, and what should be on the screen?

If the code waits for sentence 1 first and looks at sentence 2 afterwards, then nobody hears of
it. A rejection that nobody handles ends the process, as in exercise 06, and the screen goes dark
although the `catch` was only one line away. So the failure has to be handled where the request
starts, before any waiting. The screen shows nothing yet. When line 1 is there, the spoken
sentence 2 follows it.

## Ready? Write yes below once your answers are final.

yes
