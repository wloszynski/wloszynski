# What happens when an agent changes code after review?

Imagine a coding agent fixes a date filter. Tests pass, another model reviews the patch and I approve it. Then the agent changes how the filter handles midnight. The pull request still has the same number. Which version did I approve?

I built a workflow around a simple rule. Every decision to merge refers to one repository, one pull request and one exact commit.

## From a ticket to a reviewed change

```mermaid
flowchart TD
    A[Ticket and acceptance criteria] --> B[Dispatcher]
    B --> C[Coding agent in a Git worktree]
    C --> D[Candidate commit]
    D --> E[Tests and behavior checks]
    D --> F[Independent model review]
    E --> G{Passed on the same commit?}
    F --> G
    G -->|Changes needed| C
    G -->|Yes| H[Human approval for this commit]
    H --> I{Still the current revision?}
    I -->|Yes| J[Eligible for merge]
    I -->|No| D
```

The dispatcher gives each task a worktree and a brief with acceptance criteria. Separate worktrees let agents edit files in parallel. Another model reviews the change, and I inspect the results before approving it.

For the date filter, a passing test suite is only part of the evidence. I also want to see a record just before midnight and one exactly at midnight, with the expected record visible for each day. The behavior check records which revision it exercised.

## What I check at merge time

I compare the current pull request head with the revisions attached to the checks, review and approval. A new commit can arrive between that comparison and the merge request. Passing the expected head to the merge operation closes that gap. Changes that require manual handling stay with me.

## Try it locally

Run [review.mjs](review.mjs) with Node.js from a checkout of this repository. It uses fictional revisions and runs entirely in memory.

```sh
node review.mjs
```

| Scenario | Expected decision |
| --- | --- |
| Every check and approval refers to the current commit | Eligible |
| A new commit arrives after approval | Blocked |
| Tests pass on the new commit but review is still for the old one | Blocked |
| The current revision fails a behavior check | Blocked |
| Human approval is missing | Blocked |

The script demonstrates the revision check in isolation. The live workflow also reads the pull request state, outstanding review threads and CI results from the provider.

[Adrian Włoszyński](https://wloszynski.com/) · [Evaluating search for coding agents](retrieval.md)
