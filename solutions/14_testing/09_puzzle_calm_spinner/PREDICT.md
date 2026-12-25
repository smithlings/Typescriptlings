# Predict before you run

Read spinner.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Draw a time line for a load of 100 ms, one of 310 ms and one of 900 ms. When does the sign come, and when does it go?

100 ms: no sign. 310 ms: it comes at 300 and goes at 800, long after the load. 900 ms: it comes at 300 and goes
at 900, because its half second was over at 800.

So the sign goes at the later of two moments: the load is over, and the sign has been there for 500 ms. Either can
be the last, so both have to look whether the other has already happened.

## What is your first idea, and which of the three loads breaks it?

Start a timer of 300 ms, show the sign when it fires, and hide it when the load is over. The 900 are right and the 100
are right. The 310 show the sign for 10 ms, which is the flash that the theatre complained about.

A dead end after that: wait for the rest of the half second before giving back the answer. The sign is
right then, and a load of 310 ms takes 800.

## Who waits for whom? Take the load of 310 ms: when does the caller get the seats?

At 310. The sign is there for the eyes, and the seats are what people came for. So there are two separate
endings: `watch` ends with the load, and the sign ends on its own, with a timer that nobody waits for.

## Two loads are open at once. What do you have to know about each of them, and what about the sign?

About each load: when its own 300 ms are over, so each has its own timer. About all of them only how many are open. About the
sign: is it there, and has it been there long enough? One timer for the page is not enough, because two
short loads in a row look like one long one to it.

## Ready? Write yes below once your answers are final.

yes
