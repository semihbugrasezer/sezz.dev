---
title: CV Screening Bot
summary: A Telegram bot that screens CVs against criteria written in plain language, using a local LLM. A score of 20 or more must cite a quote that the code has found in the CV; averages and the Top-3 ranking are computed in code.
order: 3.5
disciplines: [Autonomous AI, Applied Research]
stack: [Python, Pydantic, Ollama, LM Studio, PyMuPDF, SQLite, python-telegram-bot]
status: Technical assignment, kept as a demo · not for real applicant data
problem: A language model asked to score a CV can invent evidence, rephrase it or miscalculate the average, and its answer still looks convincing.
repo: https://github.com/semihbugrasezer/cv-screening-bot
measured: 2026-12-27
facts:
  - 179 automated tests with fake LLM clients; CI on Python 3.13 and 3.14
  - Acceptance script passed with real local models on Ollama and LM Studio
  - Five synthetic CVs per batch; no measurement of hiring accuracy
demonstrates: ["Evidence-grounded LLM scoring", "Structured output with deterministic checks", "Local model integration behind one interface"]
l10n:
  tr:
    demonstrates: ["Kanıta dayalı LLM puanlaması", "Deterministik kontrollerle yapılandırılmış çıktı", "Tek arayüz arkasında yerel model entegrasyonu"]
    summary: "CV'leri, düz cümleyle yazılan kriterlere göre yerel bir LLM ile değerlendiren Telegram botu. 20 ve üzeri her puan, kodun CV'de bulduğu bir alıntıya dayanmak zorundadır; ortalama ve ilk 3 sıralaması kodda hesaplanır."
    problem: "Bir dil modelinden CV puanlaması istendiğinde model kanıt uydurabilir, ifadeyi değiştirebilir veya ortalamayı yanlış hesaplayabilir; cevap yine de ikna edici görünür."
    status: "Teknik ödev, demo olarak duruyor · gerçek aday verisi için değil"
  de:
    demonstrates: ["Evidenzbasierte LLM-Bewertung", "Strukturierte Ausgabe mit deterministischen Prüfungen", "Lokale Modelle hinter einer Schnittstelle"]
    summary: "Ein Telegram-Bot, der Lebensläufe mit einem lokalen LLM anhand frei formulierter Kriterien bewertet. Jede Bewertung ab 20 Punkten muss sich auf ein Zitat stützen, das der Code im Lebenslauf gefunden hat; Durchschnitt und Top 3 berechnet der Code."
    problem: "Ein Sprachmodell, das einen Lebenslauf bewerten soll, kann Belege erfinden, umformulieren oder den Durchschnitt falsch berechnen – und die Antwort wirkt trotzdem überzeugend."
    status: "Technische Aufgabe, als Demo erhalten · nicht für echte Bewerberdaten"
---

## Overview

The user describes what matters in an ordinary message, for example React experience, clean code and
remote work, then sends one to five PDF CVs. One CV returns a written report. Two to five return a
Top-3 ranking as JSON. The model runs locally through Ollama or LM Studio.

The project started as a technical assignment. The bot's replies and its detailed documents are in
Turkish.

## Architecture

```mermaid
flowchart TD
    PDF[PDF] --> T[Extract text and reject unusable files]
    C[Criteria in free text] --> X
    T --> X[LLM: profile and quote drafts]
    X --> G[Code: keep only quotes found in the source]
    G --> V[LLM: supports, contradicts or irrelevant]
    V --> E[LLM: score, citing evidence IDs]
    E --> S[Code: check IDs, average and rank]
    S --> R[Report or Top-3 JSON]
```

## Design decisions

- **Quotes are located, not trusted.** A quote counts only if it matches the source text, allowing
  for line-break whitespace. A changed number, negation or word is rejected.
- **Code assigns the evidence IDs.** The model can choose from verified IDs but cannot create one.
- **Unsupported scores become 0.** A score of 20 or more needs a verified supporting quote for the
  same criterion. When a score changes, the written evaluation is rebuilt to match it.
- **The scoring step does not see the raw CV.** It works from validated JSON, which limits what
  instructions hidden in a CV can influence.
- **The model does no arithmetic.** Averages and ranking are plain Python functions.
- **Output is constrained by a schema.** An invalid answer gets one repair attempt, then the user
  sees a controlled error.

## What testing changed

An earlier version checked only that the words of a quote appeared in the CV. That did not show that
the quote supported the criterion, so a separate verification step was added.

Small models were a limit of their own. A 0.5B model could not produce valid JSON in two attempts;
the bot reported the error instead of crashing.

## Evidence

| Recorded run | Five-CV batch |
| --- | --- |
| `qwen2.5:7b`, Ollama, Apple M2 with 16 GB | 991 s |
| `google/gemma-4-e4b`, LM Studio, same machine | 1,564 s |
| Remote GPU, after the verification step was added | 180 s |

All three passed the acceptance script. The runs used synthetic CVs, so they show that the pipeline
holds together, not that its judgement of candidates is accurate. The first two came before the
verification step and are not directly comparable with the third.

## Limitations

- Scanned PDFs without a text layer are rejected; there is no OCR.
- A five-CV batch took roughly 8 to 27 minutes on a laptop.
- SQLite data is not encrypted, and there is no access control, audit log or rate limiting.
- vLLM shares the LM Studio adapter but was not tested live.
- It is meant to support a human reviewer, not to make hiring decisions.

## Source

Links point at commit `f5c5caf`; the documents are in Turkish.

- [`docs/LLM_PIPELINE.md`](https://github.com/semihbugrasezer/cv-screening-bot/blob/f5c5cafad559c9e056c7fb6a31f3c6e00c697554/docs/LLM_PIPELINE.md): prompts, schemas and evidence checks
- [`docs/VALIDATION.md`](https://github.com/semihbugrasezer/cv-screening-bot/blob/f5c5cafad559c9e056c7fb6a31f3c6e00c697554/docs/VALIDATION.md): dated runs, failures and fixes
- [`app/domain/grounding.py`](https://github.com/semihbugrasezer/cv-screening-bot/blob/f5c5cafad559c9e056c7fb6a31f3c6e00c697554/app/domain/grounding.py): how quotes are located
- [`SECURITY.md`](https://github.com/semihbugrasezer/cv-screening-bot/blob/f5c5cafad559c9e056c7fb6a31f3c6e00c697554/SECURITY.md): data handling and production gaps
