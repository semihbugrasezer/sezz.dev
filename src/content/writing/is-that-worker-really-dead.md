---
title: 'Is that worker really dead? Four answers, and the one I kept'
description: 'After a restart, my agent system has to decide whether an unfinished run was abandoned or is still working. Each clever answer had a hole, and the version in use today is the simplest one.'
slug: is-that-worker-really-dead
created: 2026-12-28
topic: Agentic AI
kind: article
tags: [agents, reliability, concurrency, linux, acthelm]
draft: false
---

## The problem

In Acthelm, a coding run can take more than an hour. While it works, it holds a lease on the
repository, so that no second run touches the same code. If the worker crashes, the run stays marked
as started and the lease stays taken.

So a restarted worker finds a started run and has to choose:

- The owner is dead: free the repository and move on.
- The owner is alive: do not touch anything.

Waiting too long costs time. Guessing "dead" too early is worse, because two runs could then work on
the same repository.

## How I found it

None of these versions reached production. Reviews before release kept asking the same thing: what does
this check really prove?

| Version | Rule | What it missed |
| --- | --- | --- |
| 1 | After a restart, every started run is dead | A second worker can be running at the same time |
| 2 | Dead if its process id is gone, or belongs to a newer process | A process in another container is also "not there" |
| 3 | The same, but only inside the same container | Replacing the container gives it a new identity, so a dead run looked unknown |
| 4 | Dead if its file lock is free | An old rule beside it still ended any run after one hour, alive or not |

Versions 2 and 3 share a mistake. "I cannot see it" is not the same as "it is gone".

## How I fixed it

Version 4 let the kernel answer. Each worker locks a file of its own and holds the lock for as long
as it lives. The kernel releases it when the process is gone, whether it crashed, was killed or went
down with the machine. The next worker tries to take that lock:

- **It gets the lock:** the owner is gone. Recover the run now.
- **It does not:** the owner is alive. Leave it alone, however old the run is.
- **It cannot tell:** wait for the time limit.

The last fix was to make the one-hour rule obey the same three answers.

## Then I took it out

The lock was one part of a larger piece: switching the worker on for one run and off again. Four reviews
of that piece kept finding defects, and nothing in the release used it yet. So I moved all of it to a
later release, where it can be built and checked together with the part that needs it.

The code that runs today uses only time. A coding run may take 75 minutes, its lease lasts as long,
and a run older than that counts as lost. After a crash the repository can stay blocked for that
long. With one worker and a few runs a day, I can live with it.

## What I took from it

- Write down what a check proves, not what it suggests.
- Allow "I do not know" as an answer, and make it the careful one.
- A good solution can still be too much for the release it is in.

## Source

- The four versions: [`4a1eee5`](https://github.com/Seerxo/Acthelm/commit/4a1eee53), [`90c64fa`](https://github.com/Seerxo/Acthelm/commit/90c64fa526e5ac4716875589c897d8f1d8076032), [`6c2f5ad`](https://github.com/Seerxo/Acthelm/commit/6c2f5ad2118c39dd3514396612b9dbba5e12b16f), [`90f6563`](https://github.com/Seerxo/Acthelm/commit/90f6563d04c0d25209a61c791fb14bbef87db63c)
- The time rule brought in line: [`0ffff75`](https://github.com/Seerxo/Acthelm/commit/0ffff75f03b0f878a92d4862a1d89a247aa48ba4)
- Moved to a later release: [`2470b2f`](https://github.com/Seerxo/Acthelm/commit/2470b2fa)
- Today's rule: `recover_stale` in [`app/worker.py`](https://github.com/Seerxo/Acthelm/blob/71bd5d3598aa5ffe4c8ec541e83b6ef66cbb0a73/app/worker.py)
- Earlier article: [Why my agent worker does not close its own tasks](/why-my-agent-worker-does-not-close-its-own-tasks/)

---

*Written with AI assistance from the project's source code and commit history; every claim was checked against the linked commits.*
