---
title: 'The AI reviewer rejected a correct change, and it was right'
description: 'In the first real task for my merge step, the reviewer said no to code that had passed every check. We had given it a promise instead of evidence.'
slug: the-ai-reviewer-was-right-to-say-no
created: 2026-12-28
topic: Agentic AI
kind: article
tags: [agents, code-review, reliability, ci, acthelm]
draft: false
---

## The problem

In Acthelm one AI agent writes a change and another reviews it before it can be merged. The reviewer
gets a packet: the diff, the task and a summary of the checks. It is told to approve only if that
summary supports the change. A rejection is final for that change.

In the first real task of the merge step, every required check on GitHub had passed. The reviewer
still rejected the change.

## How I found it

I did not have to guess, because the reviewer gives its reason. The packet contained one fixed sentence:

> CI success is verified on GitHub for this exact commit before any merge

That is a promise about later. It does not say that anything has passed. The reviewer had been told
to look for evidence, found none and said no. The instructions were fine and the reviewer followed
them. The packet was wrong.

## How I fixed it

**First attempt.** Right before asking, the system now reads the required checks for that exact commit
from GitHub and lists them in the packet. If one is missing, still running or failed, it does not ask
at all, so no review is wasted.

**The review of that fix said no as well.** The text said that every check had passed because another
part of the system had reported "complete". From the change alone, nobody could verify that.

**Second attempt.** The code that writes the text now decides from GitHub's own fields: one run of each
required workflow, for this commit, from a pull request, finished with success. A run's display name
is left out, because the change under review can choose that name.

## A related case: the answer that got lost

A review can also end without a usable answer: a timeout, a broken connection, or text that is not a
verdict. The system used to treat that as "no answer yet" and asked again.

But the lost answer may have been a rejection. Asking again until somebody approves turns a no into a
yes. Now, if the reviewer may have answered and the answer is lost, the task stops and waits for me.
If the request clearly never reached the reviewer, it is still safe to ask again.

The commit describes what could happen, not an incident.

## What I took from it

- When a reviewer says no to good code, look first at what it was shown.
- Give a reviewer facts it can check, not the conclusion of another component.
- "No answer" and "an answer I lost" are different states.

The reviewer is still a model. It can miss real problems, which is why the checks run separately and
the decision to merge stays with me.

## Source

- Check results instead of a promise: [`558d753`](https://github.com/Seerxo/Acthelm/commit/558d753fdf5e049081f1ebcb877be6f2717f0c48)
- Decided from GitHub's own fields: [`ae6c61e`](https://github.com/Seerxo/Acthelm/commit/ae6c61ee7b9e990bb446ff7bca91f4ce47c1fa8a)
- Lost answers: [`72e317a`](https://github.com/Seerxo/Acthelm/commit/72e317a04a38472f64fac5ce50d910e0f6aee3fc)
- [Acthelm case study](/projects/acthelm/)

---

*Written with AI assistance from the project's source code and commit history; every claim was checked against the linked commits.*
