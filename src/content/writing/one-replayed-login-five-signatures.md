---
title: 'One replayed login, five signatures: a cache with the wrong key'
description: 'SigSieve remembered requests it had already signed. Changing the user name was enough to look new. How I found it, what I measured before fixing it, and a claim I had to correct.'
slug: one-replayed-login-five-signatures
created: 2026-12-28
topic: Security Engineering
kind: article
tags: [ssh, security, rust, caching, sigsieve]
draft: false
---

## The problem

SigSieve sits between a server and your SSH agent and passes on only the keys you allow. A malicious
server that you log in to can record that login and send the same request again. The new signature
does not log it in anywhere, because it belongs to the old session. But each one can make your
security key or fingerprint reader ask for a touch, and people who are asked often stop reading.

So SigSieve remembered every request it had handled, as a hash of the whole request. The same request
again got no second signature.

The request also contains the user name. SigSieve reads that field and ignores it. Change the name, and
the hash is different.

## How I found it

An internal, AI-assisted review raised the question. I then tested it with a recorded OpenSSH login
and a mock agent that counts signatures:

| Replay | Signatures |
| --- | --- |
| The same request five times | 1 |
| Five requests with five different user names | 5 |

A general limit of 32 signatures at once, then four per second, still applied. The cache did nothing.

Measuring for the fix showed a second way around it: the same RSA key with SHA-256 and with SHA-512
also counted as two requests.

## How I fixed it

The cache asked "have I seen these bytes?" The question that matters is "have I already signed for
this login with this key?" So its key is now the verified session id together with the public key.
Nothing else in the request can change that.

This is stricter than the SSH standard, which allows more than one signature in a session. Before
changing it, I measured normal OpenSSH logins (version 10.5, on a Mac): never more than one signature
per session and key, so the new limit refused none of them. The restriction is documented for other
clients.

The new tests replay the login with other user names and other RSA algorithms, and from several
connections at once. They fail on the old code and pass on the new.

## The claim I had to correct

The release notes of that version said "at most one upstream signature per recorded session". That was
wrong, and not only because of this bug: entries also expire. I corrected the notes on the day of the
finding.

It is still not full protection against replays. The cache keeps 256 entries for up to five minutes,
and a restart empties it. The fix is part of version 1.0.0, and nobody independent has reviewed it yet.

## What I took from it

- Build a cache key from what you want to limit, not from what arrived.
- If a parser ignores a field, check that nothing else depends on it.
- Before making something stricter, measure what normal use looks like.

## Source

- F-47 and F-22 in [`docs/FINDINGS.md`](https://github.com/semihbugrasezer/sigsieve/blob/9ee09f13a37e8efd05fc91a2973850556bdc4768/docs/FINDINGS.md)
- The fix: [pull request #57](https://github.com/semihbugrasezer/sigsieve/pull/57)
- [Compatibility with SSH clients](https://github.com/semihbugrasezer/sigsieve/blob/9ee09f13a37e8efd05fc91a2973850556bdc4768/docs/SSH_COMPATIBILITY.md)
- Earlier article: [Filtering an SSH agent](/filtering-an-ssh-agent-the-hard-part-was-not-the-protocol/)

---

*Written with AI assistance from the project's source code and documentation; every claim was checked against the linked sources.*
