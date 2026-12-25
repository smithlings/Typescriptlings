# First move: it works here

A message from a colleague in a hiking club. The club's website runs on a small server with Linux. Node
runs the built JavaScript there, and the code of a page is loaded when somebody opens that page for the first
time.

> The new map page is live since this morning, and it answers 500 for everybody. All the other pages
> are fine, also the new list of huts. On my laptop the map is perfect, I have clicked through every route. `tsc`
> and the tests are green. I have started the server again twice. We
> want to send the link to 900 members tonight. What did I do wrong?

The map page reads its settings from the environment, draws a map with a package, and fills it with
the routes from a file. All three are new with this page.

You can run any of these checks. They do not cost the same, and one check can decide what the
next one is worth.

Checks:

a. Copy the `.env` file of the laptop to the server and start it again. (2 minutes)
b. Compare the version of Node and the system on the laptop with those on the server. (2 minutes)
c. On the laptop, start the packed folder that the server got, in an empty folder, with the production packages only and with no settings except those that the server has. (20 minutes)
d. Open the map page once, and read what the server writes to its log at that moment. (5 minutes)
e. List the files in the server's folder, and compare the list with the one from the project. (5 minutes)

Causes:

1. A setting that the map page needs is missing in the server's environment.
2. The code asks for a file by a name that differs from the real one in an upper-case letter.
3. The server has an older Node, and the page uses something that this version does not know.
4. The file with the routes is not in the packed folder.
5. The package that draws the map is only listed under `devDependencies`.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: the first error names a setting, a package, a file or a function, and that takes away most of the list
Check: d

## Move 2

Expect: either the file is not there at all, or it is there under a name that is not quite the same
Check: e

## Move 3

Expect:
Check:

## Move 4

Expect:
Check:

## Move 5

Expect:
Check:

## Cause

Cause: 2

## Next time
