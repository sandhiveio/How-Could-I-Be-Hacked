"""Measure top-five retrieval on labeled queries using the normal offline search."""
import argparse
import hashlib
import json
from pathlib import Path
import sqlite3

from corpus import search
from offline_io import read
from review_assessment import digest


ROOT = Path(__file__).resolve().parents[1]
TOP_K = 5


def snapshot(library):
    reference = library / "references" / "vyber07.json"
    return {
        "index_sha256": digest(library / "index.sqlite"),
        "reference_sha256": digest(reference) if reference.is_file() else None,
    }


def evaluate(library, suite):
    suite_bytes = suite.read_bytes()
    queries = json.loads(suite_bytes)
    if not isinstance(queries, list) or not queries:
        raise ValueError("The suite must be a nonempty list of query labels")

    before = snapshot(library)
    results = []
    seen = set()
    for label in queries:
        query_id, query = label["id"], label["query"]
        expected, distractors = label["expected_step"], label["distractor_steps"]
        if (not query_id.strip() or query_id in seen or not query.strip()
                or not expected.strip() or not isinstance(distractors, list)
                or any(not step.strip() for step in distractors)
                or len(set(distractors)) != len(distractors) or expected in distractors):
            raise ValueError(f"Invalid or duplicate query label: {query_id}")
        seen.add(query_id)

        top_steps = [
            f"{hit['case_id']}/{hit['iteration_id']}" for hit in search(library, query, TOP_K)
        ]
        ranks = {}
        for rank, step in enumerate(top_steps, 1):
            ranks.setdefault(step, rank)
        results.append({
            "id": query_id,
            "query": query,
            "expected_step": expected,
            "expected_rank": ranks.get(expected),
            "distractor_ranks": {step: ranks.get(step) for step in distractors},
            "top_steps": top_steps,
        })

    if before != snapshot(library):
        raise ValueError("The library changed during evaluation. Rerun against a stable snapshot.")

    expected_hits = sum(result["expected_rank"] is not None for result in results)
    distractor_hits = 0
    distractors_ahead = 0
    for result in results:
        ranked_distractors = [rank for rank in result["distractor_ranks"].values() if rank is not None]
        if ranked_distractors:
            distractor_hits += 1
            expected_rank = result["expected_rank"] or TOP_K + 1
            distractors_ahead += min(ranked_distractors) < expected_rank
    return {
        "suite_sha256": hashlib.sha256(suite_bytes).hexdigest(),
        "top_k": TOP_K,
        "snapshot": {**before, "search_sha256": digest(ROOT / "scripts" / "corpus.py")},
        "summary": {
            "queries": len(results),
            "expected_hits": expected_hits,
            "hit_rate": expected_hits / len(results),
            "queries_with_distractor_hits": distractor_hits,
            "queries_with_distractors_ahead": distractors_ahead,
        },
        "queries": results,
    }


def compare(report, baseline):
    if any(report[key] != baseline[key] for key in ("suite_sha256", "top_k")):
        raise ValueError("The baseline must use the same query suite and cutoff")
    changes = []
    for previous, current in zip(baseline["queries"], report["queries"], strict=True):
        if (previous["id"] != current["id"] or previous["expected_step"] != current["expected_step"]
                or previous["distractor_ranks"].keys() != current["distractor_ranks"].keys()):
            raise ValueError("Baseline query labels do not match the current report")
        previous_ranks = {previous["expected_step"]: previous["expected_rank"], **previous["distractor_ranks"]}
        current_ranks = {current["expected_step"]: current["expected_rank"], **current["distractor_ranks"]}
        for step, rank in current_ranks.items():
            if previous_ranks[step] != rank:
                changes.append({
                    "query_id": current["id"],
                    "step": step,
                    "label": "expected" if step == current["expected_step"] else "distractor",
                    "baseline_rank": previous_ranks[step],
                    "current_rank": rank,
                })
    return {
        "snapshot": baseline["snapshot"],
        "summary": baseline["summary"],
        "rank_changes": changes,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--library", type=Path, default=ROOT / "library")
    parser.add_argument("--suite", type=Path, default=ROOT / "references" / "retrieval-queries.json")
    parser.add_argument("--baseline", type=Path, help="JSON output saved from a previous run")
    args = parser.parse_args()
    try:
        report = evaluate(args.library, args.suite)
        if args.baseline:
            report["baseline"] = compare(report, read(args.baseline))
    except (OSError, ValueError, KeyError, TypeError, AttributeError, sqlite3.Error) as exc:
        parser.error(str(exc))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
