# The extra pack deploy

Three exercises on a program that somebody else starts and stops: a platform such as Docker or
Kubernetes. Nothing has to be installed, and no image is built. Set the pack up
with `npm run setup -- deploy`, and start with `npm run watch -- deploy`.

| Exercise         | What it is about                                         |
| ---------------- | -------------------------------------------------------- |
| 01_ferry_tickets | settings, a secret from a file, and a start that refuses |
| 02_snow_report   | the difference between alive and ready                   |
| 03_photo_prints  | a worker that gets SIGTERM and gives its work back       |

They are for after chapter 33 and continue what is there. 24_architecture/02_config_at_startup reads
settings once. 18_http_server/06_graceful_shutdown stops a server. 33_on_your_own/02_ready_to_run has both in one
program. New here are the secret, readiness, and a worker that gives work back.

## Settings and secrets

- The same program runs on your computer, in a test and for real. Only the settings differ, so they come from
  outside. In a container that is often the environment.
- A program that cannot work with its settings should end at once, with an exit code that is not 0 and a text that says
  what to repair. Then the platform can keep the old version running, and a person sees why.
- A default is good for something harmless, such as a port. A default for a secret or for the address of another
  service hides that somebody has forgotten it.
- A secret in an environment variable is easy to lose: all processes that the program starts can get it, and it is in every
  log that prints the environment. [Docker Compose](https://docs.docker.com/compose/how-tos/use-secrets/) puts secrets
  into files in `/run/secrets/` for this reason. Then the variable holds only the path. The
  [image of Postgres](https://hub.docker.com/_/postgres), for example, reads `POSTGRES_PASSWORD_FILE`.
- An editor often puts a line end after the secret.

## Alive and ready

The names of the paths are up to you. The two questions come from
[Kubernetes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/):

| Question                         | When the answer is no           | So say no only when                     |
| -------------------------------- | ------------------------------- | --------------------------------------- |
| Alive? (liveness, here /livez)   | the platform starts it again    | a new start would help                  |
| Ready? (readiness, here /readyz) | it gets no requests for a while | this copy cannot answer, and others can |

- If "alive" depends on another service, a fault over there restarts all your copies, and that repairs nothing.
- If "ready" depends on something that all copies share, they are all "not ready" at the same moment, and nobody is left.
- A program that stops says "not ready" first and goes on answering for a moment, because the others need time to notice.
  When Kubernetes itself deletes a pod, it takes it off the list without asking. Not every platform does.

## The end

- The platform sends SIGTERM, waits, and sends SIGKILL, which no program can catch.
  [Docker](https://docs.docker.com/reference/cli/docker/container/stop/) waits 10 seconds on Linux if nobody says otherwise, and
  [Kubernetes](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/) 30. The limit of your program has to be
  shorter than that: 25 seconds fit Kubernetes, and are too long for a plain `docker stop`. Use 8 there, or `docker stop --timeout 30`.
- What your program does in this time: take nothing new, finish what runs, give back or write down the rest, end.
- SIGKILL, a power cut and a crash leave no time at all. So a real queue also has to notice by itself that a worker has gone,
  for example when nobody has reported the job after some minutes. The same helps when a queue hands out a job
  and the worker has just stopped listening. Then a job can run twice, and the work has to stand that (18_http_server/09_idempotency_keys).
- `AbortController` tells a running piece of work that it should stop. It is a request: the work has to listen.

## A Dockerfile

**We have never built this image or run it.** On the computer where this course is made there is no Docker. The lines
follow the documentation of [Docker](https://docs.docker.com/reference/dockerfile/) and of the
[image of Node](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md), read in December 2026.

```dockerfile
FROM node:26-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

COPY src ./src

USER node
CMD ["node", "src/main.ts"]
```

- `package.json` is copied before the code. Docker keeps the result of each step, so `npm ci` runs again only
  when the packages change.
- `USER node`: without it, the program runs as root in the container. The image of Node brings this user along. The files of the
  program belong to root, so the program can read them and not change them.
- `CMD` with brackets starts Node directly. Without brackets, a shell starts it, and the signal goes to the shell, which does not
  pass it on. Your program then never hears of SIGTERM and is killed when the time is up. The image of Node has a small script in front of
  `CMD`. It replaces itself with your command, so it is not in the way.
- Node is then process 1 of the container. For process 1, Linux
  [drops a signal](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html) that the program has no handler for. With
  `process.on("SIGTERM", ...)`, as in these exercises, it arrives. `docker run --init` puts a small program in front that passes
  signals on and cleans up after child processes.
- No secret belongs in here, also not for a moment: what one step writes stays in the image, even when a later step deletes it. A
  `.dockerignore` with `node_modules`, `.git` and `.env` keeps those away from every `COPY`.
- `26-slim` moves on with each release. A full version, or the digest of an image, stays the same until you change it.
- To go back to an old version quickly, give each image a name of its own, such as the commit, and never reuse one. Going back then
  means starting the image from before. A database that has changed meanwhile does not go back with it, so both versions
  have to work with it for a while.
