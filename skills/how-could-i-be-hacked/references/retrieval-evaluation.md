# Offline retrieval evaluation

Use this optional check when changing the published library, indexed text, or ranking.
It runs the normal offline search on the English queries in [retrieval-queries.json](retrieval-queries.json).
Each query labels one expected defensive step and related distractors using
`case_id/iteration_id`, the step identity used by the index.

From the skill directory, save the baseline and compare it with the updated snapshot.
Use paths outside the skill directory for the reports.

```sh
python scripts/evaluate_retrieval.py --library ../previous-library > ../retrieval-before.json
python scripts/evaluate_retrieval.py --baseline ../retrieval-before.json > ../retrieval-after.json
```

The second command defaults to the bundled library. For a change to the ranking code,
run the baseline with the previous version of the evaluator and search code. Keep the same
query suite for both runs. Pass `--suite PATH` to use a different labeled set.

`summary.hit_rate` is the share of queries whose expected step appears in the first five
raw results. Ranks are one-based. If several results point to the same step, its first
rank is recorded and subsequent results still occupy their original slots. A rank of
`null` means the step did not appear in the first five. The report counts queries with a
labeled distractor in the top five and queries where a labeled distractor beats the
expected step or appears while the expected step is absent. `baseline.rank_changes` shows
per-step movements, including entries and exits. Unlabeled results have unknown relevance.

The seed set includes both direct and paraphrased queries, such as a paraphrase for the
joint sort and filter policy that can retrieve list compatibility checks first. Inspect
the changed ranks before interpreting an aggregate. Low scores are diagnostic. The command
exits nonzero for input or execution errors. The report pins the suite, index, and search code
by SHA-256 so saved runs can be compared.
