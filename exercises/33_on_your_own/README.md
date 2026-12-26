# On your own

The chapters before this one each had a subject. This one has none. Each exercise
is a piece of work as you could get it from somebody, and you decide what it needs.

| Exercise                | What you get                                              |
| ----------------------- | --------------------------------------------------------- |
| 01_twelve_places        | code that works, and a change request                     |
| 02_ready_to_run         | a server for your laptop, which has to run somewhere else |
| 03_from_an_empty_folder | a brief, and no code                                      |

## Who starts your program

You start a program in a terminal, read what it prints and stop it with Ctrl+C. On
a server, another program does that. Two common ones are systemd, which most Linux
systems use to start their services, and Docker, which runs a program in a
container: closed off, with its own files. You tell each of them in a file what to
do. Here is one of each for 02_ready_to_run, so that you have seen them.

These files were written from the documentation of
[systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html),
[Docker](https://docs.docker.com/reference/dockerfile/) and the
[Node image](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md).
Nothing here was run with systemd or Docker, so read them as an explanation and
not as something to copy.

### A service file

It has three parts: `[Unit]` says what this is, `[Service]` how to run it, and `[Install]` when to
start it without being asked. `/etc/systemd/system/bakery.service`:

```ini
[Unit]
Description=Orders of the bakery

[Service]
ExecStart=/usr/bin/node /opt/bakery/main.ts
Environment=BAKERY_PORT=3000
Environment=BAKERY_DATA=/var/lib/bakery
Environment=BAKERY_MAIL=http://localhost:2525/
User=bakery
TimeoutStopSec=10
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

| Line                 | What it is for                                                                    |
| -------------------- | --------------------------------------------------------------------------------- |
| `Description`        | the name that people see in lists and logs                                        |
| `ExecStart`          | the program, with its full path, and what it gets as arguments                    |
| `Environment`        | one setting. Your program reads it from `process.env`                             |
| `User`               | who the program runs as. Without this line that is root, who may do everything    |
| `TimeoutStopSec`     | the stop limit, in seconds                                                        |
| `Restart=on-failure` | start it again after a code other than 0 or a crash. An end by SIGTERM is neither |
| `WantedBy`           | start it together with the computer, once you have run `systemctl enable bakery`  |

`multi-user.target` is systemd's name for a computer that has started and is ready for its users.
The user `bakery` has to exist, and has to be able to write to `/var/lib/bakery`. Then these two
commands, run as root, make systemd read the file and start the program:

```sh
systemctl daemon-reload
systemctl start bakery
```

### A container file

From this file Docker builds an image: your program, packed together with everything it needs to run.
A container is started from an image, as often as you like. `Dockerfile`:

```dockerfile
FROM node:26-slim
WORKDIR /app
COPY package.json main.ts mail.ts ./
USER node
ENV BAKERY_PORT=3000 BAKERY_DATA=/data
ENTRYPOINT ["node", "main.ts"]
```

| Line                | What it is for                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `FROM node:26-slim` | what the container starts with: a small Linux that has Node 26                               |
| `WORKDIR`           | the folder to work in                                                                        |
| `COPY`              | your files, copied into that folder. There are no packages to install                        |
| `USER`              | who the program runs as. The Node image has a user `node`, who must be able to write `/data` |
| `ENV`               | settings. Whoever starts the container can change them, and has to add `BAKERY_MAIL`         |
| `ENTRYPOINT`        | the program to start, and its arguments                                                      |

A file that you add to the program has to be added to the `COPY` line too. Inside a
container, `localhost` is the container itself, so the mail service needs another
address there. In the folder with the program, the first command builds the
image and names it `bakery`, and the second one starts it:

```sh
docker build -t bakery .
docker run --name bakery -p 3000:3000 -v /srv/bakery:/data -e BAKERY_MAIL=http://mail.example.com/ bakery
```

- `-p` connects port 3000 of the computer to port 3000 of the container. Without it, nobody
  reaches the program from another computer.
- `-v` connects the folder `/srv/bakery` of the computer to `/data`. Without it, the orders are
  gone together with the container.
- `-e` is one more setting.
- `--name` gives the container a name, and `docker stop bakery` ends it.

### The stop limit

Both ask your program to end by sending the signal SIGTERM, and wait. If it still
runs when the time is up, they end it with SIGKILL, which no program can notice.
Docker waits 10 seconds unless you say otherwise. systemd waits 90 seconds, and here
the file says 10. The limit has to be longer than the time your own program allows
itself, which is 5 seconds in 02_ready_to_run.

### Who receives SIGTERM

systemd sends it to all processes of the service. `docker stop` sends it to one: the
first process in the container. So it matters which one that is.

Linux treats this first process in its own way: the documentation of Docker says that it
ignores SIGTERM unless it is written to do something about it. Without a listener for
SIGTERM, your program would go on there until the time is up, and then be killed.

- `ENTRYPOINT ["node", "main.ts"]` starts Node directly, and your program gets the signal.
- `ENTRYPOINT node main.ts` starts a shell, `/bin/sh -c`, and the shell starts Node.
  Docker's documentation says that your program then gets no SIGTERM from `docker stop`.
  It is killed when the time is up, in the middle of whatever it does.
- With `npm start`, npm is in between. The documentation of the Node image says that
  npm swallows the signal, and starts `node` directly for that reason.

### No secrets in these files

The bakery has no password. If your program needs one, do not write it here:

- These files are usually in git, and what git once had stays in its history.
- Anybody who has the image can read an `ENV` line with `docker inspect`.
- Other users of the computer can ask systemd for the `Environment` of a service. Its
  documentation says that such variables are not suitable for secrets.

Give a secret to the program at the start, from a place made for it. systemd has
`LoadCredential` for that. For a secret that only the build needs, Docker has
`RUN --mount=type=secret`.

## What this form cannot teach

A test can start your program and read its answers. It cannot give you:

- A real server, with accounts, names, certificates, a firewall, a bill and a disk
  that fills up.
- A program that you keep alive for months, and somebody who calls at night.
- Git with other people: a push that is refused, a review, a disagreement.
- Taste. A test accepts a badly built program if it does the right thing. Only
  a reader can tell you.

So show somebody your code, and put something small on a real server.
