# Predict before you run

Read link.ts, then write your answer under the question and save. The runner does not run
the tests until it has an answer. It keeps your first answer, so you can compare it later.

## Would you write this type in the program of a small site? What does it cost, and who pays?

No. It is some twenty lines that few people in a team can change, the messages are longer than with a
plain object, and each new wish (a list of values, `?page=2`) makes it harder. Whoever changes it next
pays, and that is often somebody who only wanted a link. A plain function for each link does
the job. The type is worth it in a library: written and tested once, used in thousands of calls. That is
why routers have it, and you now can read what theirs does when it refuses a call.

## Ready? Write yes below once your answers are final.

yes
