# How I evaluate search for coding agents

“Where did we agree on this change, and what actually shipped?” The original proposal might be in Jira, the decision in a Confluence table and the implementation in a pull request. A plausible answer can still point to an obsolete plan.

I built a read-only MCP server in TypeScript that lets an agent search all three sources and follow each result back to its origin. I wanted to know where a bad answer came from. Did the agent miss the relevant document, or did it misread what it found?

## Two ways to test the system

```mermaid
flowchart LR
    A[Jira, Confluence, GitHub] --> B[SQLite search index]
    B --> C[MCP tools]
    C --> D[Agent answer with sources]
    C --> E[Check source rank]
    D --> F[Evaluate answer]
```

I saved **101 queries** the agent had issued and replayed them against two versions of the index and ranking logic. Using the same queries kept changes in the agent’s wording out of the comparison.

| Offline retrieval metric | Before | After |
| --- | ---: | ---: |
| Expected source in the first five results | 64 / 101 | 77 / 101 |
| Mean reciprocal rank | 0.47 | 0.60 |

Mean reciprocal rank rewards finding the source early. A first-place result contributes 1, a second-place result contributes 0.5 and a missing result contributes 0.

I also ran a fixed set of **30 questions** through the full MCP client. An LLM judge accepted **26, 27 and 26 answers** in the final three runs. This was a development benchmark. I used the same questions while tuning the system, so the scores describe performance on that set.

## What changed

The same boilerplate appeared across many repositories. I reduced its weight, gave more weight to titles and paths, and split long decision tables into individual rows with their column headings. That last change let a result carry the meaning of its fields.

In one comparison, adding embeddings to BM25 moved the answer score from 22 to 23 out of 30. Repeated runs with the same configuration varied by more than that. I kept BM25 as the default and focused on improving the source text and ranking.

## Try a small example

In this fictional decision log, both exports have a retention period. A search for the retention period of an invoice export needs to return the right row along with its headings.

Run [retrieval.py](retrieval.py) with Python 3 and SQLite FTS5 from a checkout of this repository.

```sh
python3 retrieval.py
```

The script builds two in-memory indexes from identical records. The first stores only cell values. The second keeps the headings with each row. Try changing the query to `refund retention` to see which policy comes back. The demonstration isolates one indexing decision and uses its own small dataset.

[Adrian Włoszyński](https://wloszynski.com/) · [Agent review workflow](agent-harness.md)
