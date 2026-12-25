# Key

## a

cost: 2 minutes
The map page still answers 500. Forty minutes later somebody asks why nobody has confirmed their
registration for Sunday: the laptop's settings send all mail to a test address. Nine people have
registered since the restart.

Had the page worked, you would know that some setting is the reason, and not which one. A `.env` from a
laptop also brings passwords and addresses to a place where they do not belong.

## b

cost: 2 minutes
The laptop is a Mac with Node 26.3. The server has Linux and Node 26.1.

Two differences, and both can matter. The release notes between the two versions name fixes and nothing that
a map would need. That is a remark about Node and no proof, and it does not say what the page stumbles over.

## c

cost: 20 minutes
The map page works, with all its routes.

So the folder, the packages and the settings are enough to run the page, and the reason
is something that the two machines do differently. This is a strong check: it takes three causes off the
list at once. It costs four times as much as a look into the log, and it does not say what the machines disagree about.

## d

cost: 5 minutes
One entry for each visit, always the same:

`Error: ENOENT: no such file or directory, open '/srv/club/dist/data/Routes.json'`

The page got as far as reading its routes. Its code was loaded, the map package was found, and the folder
in the path is the right one. Whether the file is missing or has another name, the message does not say:
for Linux that is the same.

## e

cost: 5 minutes
The two lists are equal, 212 files each, with the same names and sizes. In `dist/data` there are `huts.json` and
`routes.json`.

So everything has arrived. If you do not know yet which file the page asks for, this list looks fine from
top to bottom.

## cause 1

verdict: wrong
A missing setting is the most common reason for "it works on my laptop", so it is right to think of it
first. A page without one usually fails with `undefined` in a message or in a path. What does the server say when the page fails?

## cause 2

verdict: right
The code reads `Routes.json`, and the file is called `routes.json`. A Mac and Windows normally find a file whatever the
case of its letters, and Linux finds only the exact name. So the page works on every laptop in the club and on no server.

`tsc` compares the letters too, but only in an `import`. A path that is given to `readFile` is a text like any other, and no
compiler looks at it. A test that opens the page finds the mistake if it runs on Linux, for example on a build server.
Repair the name in the code, and add that test.

## cause 3

verdict: wrong
An older Node fails with a function that does not exist or with a syntax error, and the message names it. Which versions run on
the two machines, and which word would you look for in the log?

## cause 4

verdict: wrong
A build that copies only the `.js` files is a common reason, and the error looks exactly like this one. What
would the list of files on the server show if it were true? Compare it with the name that the page asks for,
letter by letter.

## cause 5

verdict: wrong
Then the page's code could not be loaded, and the error is `ERR_MODULE_NOT_FOUND` with the name of the package. The
rest of the site would run, since the code of a page is loaded late. What does the first error name, a package or a file?

## order

moves: d, e
cue: loose-type
The server has already written down what it stumbled over, and reading it costs five minutes. The message
takes away the setting, the package and the older Node together. Two causes are left, and
one list of files tells them apart, now that you know the name to look for.

Starting with check c is a good second choice. It would be the first when there is no log, or when the log says only
"internal error". Then check b would name the difference between the machines.

Check a is the tempting one: two minutes, and sometimes the page works afterwards. But it changes
the server before you know anything, and it hides which setting was missing.

Had the log said `ERR_MODULE_NOT_FOUND`, the list of files would be worth nothing, and `package.json` would be the
next thing to open.
