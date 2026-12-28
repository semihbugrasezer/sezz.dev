---
title: 'The tags sounded right. Would a buyer type them?'
description: 'A test version of Seerxo wrote Etsy tags like “pooch collar add on”. How I noticed, why that improvement made it worse, and what the final number does and does not prove.'
slug: tags-that-sounded-right
created: 2026-12-28
topic: Developer Tools
kind: article
tags: [llm, evaluation, etsy, seo, seerxo]
draft: false
---

## The problem

An Etsy listing has 13 tags, and they help buyers find it. Seerxo asks an AI model to write them. The
tags kept every formal rule: 13 of them, 20 characters at most, no repeats.

For a dog bandana, one test version suggested "pooch collar add on", "canine collar scarf" and "pet park
outfit". They describe the product. But would anyone type them?

## How I found it

My tests could not tell me, because they only checked the form. So I added a different check. When a
buyer types into Etsy's search box, Etsy suggests searches. For "dog bandana" there are many
suggestions. For "pooch collar add on" there are none.
That does not prove that nobody searches for it, but it is a good warning.

I took 12 fixed products, let the same model write tags with each version, and looked up all 156.

| Version | Tags with a suggestion |
| --- | --- |
| Before | 151 of 156 |
| An intermediate version | 135 of 156 |
| Now | 156 of 156 |

The middle row is the useful one. I had changed the instructions to get better tags, and got worse ones.
The form was still perfect. Only the measurement showed it.

## How I fixed it

Better instructions alone were not enough, so the work is now split:

1. **Before writing,** the model gets real search suggestions for the product.
2. **After writing,** code looks up each tag. A tag without a suggestion is used only if a slot would
   stay empty.
3. **Claims are checked too.** A tag such as "organic" is dropped if the seller never said it.

If Etsy does not answer in time, the listing is still written, just without this data.

## What the number does not prove

156 of 156 looks perfect, and partly it has to. The code now filters with the same source that I measure
with. It shows that the filter works.

It does not show that a listing ranks higher or sells more. I have not measured that. It needs real
listings and their Etsy statistics before and after, which is the next thing I want to do.

## I also had to correct myself

I first published this as "73 of 75 before, 75 of 75 now". While preparing this article I found that the
older sample mixed tags from two different models. I measured again with the same products and the same
model, and the table above is the result.

## What I took from it

- Correct form says nothing about usefulness. Find a check from outside.
- Measure every change to a prompt, above all the ones you like.
- When a filter and a metric share a source, say so.

## Source

The Seerxo backend is private, so this measurement cannot be repeated from public code. The open part,
the command line and the MCP server, is [on GitHub](https://github.com/semihbugrasezer/seerxo), and the
[Seerxo case study](/projects/seerxo/) describes the rest.

---

*Written with AI assistance from my own test results of 28 December 2026.*
