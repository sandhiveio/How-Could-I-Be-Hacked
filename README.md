<h1><img src="assets/illustrations/sandhive-emblem.jpg" width="40" height="40" alt="SandHive" /> How Could I Be Hacked</h1>

[![README hits](https://hits.sh/github.com/sandhiveio/How-Could-I-Be-Hacked.svg?style=flat&label=README%20hits)](https://hits.sh/github.com/sandhiveio/How-Could-I-Be-Hacked/)

**Security checks from across GitHub for the PR you’re about to ship.**

[**Visit the HCI website**](https://hci.sandhive.io/) · Free skill and early access to PR monitoring

Your coding agent adapts security checks from real open-source reviews to your PR diff and runs
them locally. The report shows what those checks covered beyond your test suite, what passed,
and what still needs checking.

**192 investigation and review steps across 74 anonymized cases.** Local search and reports
run with Python and SQLite. **No API key required.**

[**Review a PR**](#quickstart) · [**See example report**](skills/how-could-i-be-hacked/references/example-pr-report.md) · [**See example PR comment**](skills/how-could-i-be-hacked/references/example-pr-report.md#example-pr-comment)

## Example PR review

ItsDangerous PR #442 added **two tests** for unexpected keyword arguments. A case from the
library expanded them into **12 comparisons** across serializer, keyword, and input type.
The proposed fix rejected the unexpected arguments in all 12. All 104 control observations
matched across the original and proposed revisions.

[Read the full review](skills/how-could-i-be-hacked/references/example-pr-report.md)

## Quickstart

Paste this prompt into your coding agent with your project open. It installs the free skill
and runs a security review in the same task.

```text
Install the how-could-i-be-hacked skill by running:
npx --yes skills add sandhiveio/How-Could-I-Be-Hacked --skill how-could-i-be-hacked -y

Then read its SKILL.md. If no project is available, ask me which project to review after installation. Otherwise, immediately use the skill to review this project. Review the current PR or changes if available; otherwise review the repository's relevant security boundaries. Run applicable local checks and return findings, evidence, and remaining risks. Don't stop at installation or change application code without my approval.
```

Requires a coding agent with terminal access, Node.js 22.20+ to install, and Python 3.10+
with SQLite FTS5 for local library searches.

To get the latest library snapshot, run `npx skills update how-could-i-be-hacked`.

## How it works

1. **Read the diff.** Identify the security-sensitive behavior the PR changes and record the base and head commits.
2. **Find relevant cases.** Search the bundled library and select steps that apply to the changed behavior.
3. **Check locally.** Adapt those steps to the PR and record what ran and what happened.
4. **Report the results.** Show which checks the library added, what blocks merge, and what remains unchecked.

SandHive reviews a daily selection of public GitHub code and turns useful checks into anonymized
cases.

[Workflow diagram](assets/illustrations/investigation-workflow.svg) · [Investigation map](assets/illustrations/investigation-cover.svg)

## Case catalog

| Example | What the review checks |
| --- | --- |
| [Session revocation](skills/how-could-i-be-hacked/library/cases/case-47e872f11dcc4421947ad049b5018bf8/case.json) | Whether existing tokens stop working after an account is disabled |
| [Secret redaction in logs](skills/how-could-i-be-hacked/library/cases/case-8febf1af62cd40e6ba9dfea83f4728cd/case.json) | Whether application and SDK loggers mask credentials |
| [OIDC group membership](skills/how-could-i-be-hacked/library/cases/case-1392ecdfbe2744d59acddd5bb54bc0d7/case.json) | Whether group membership is verified before forwarding configured groups |
| [Upload destination containment](skills/how-could-i-be-hacked/library/cases/case-88fc403c29eb4697adbfc2d944b682fe/case.json) | Whether uploads and direct writes stay within the allowed directory |
| [Release artifact visibility](skills/how-could-i-be-hacked/library/cases/case-5c4667fb970b4684ac569c5bb5a27533/case.json) | Whether shipped bundles, source maps, and provenance follow the source visibility policy |

[Full case catalog](CASE-CATALOG.md) · [Published security review results](SECURITY-REVIEW-RESULTS.md)

## Reference

### Review a module or repository

Give the skill a module path or the whole repository and name the security behavior you want
checked. The report records the revision, scope, findings, results, and gaps. [Review guide](skills/how-could-i-be-hacked/references/review.md)

### Search the library directly

Run from the repository root with Python 3.10+ and SQLite FTS5.

```sh
python skills/how-could-i-be-hacked/scripts/corpus.py search --library skills/how-could-i-be-hacked/library --query "credential masking formatter" --limit 5
```

### CLI and report format

Use `python skills/how-could-i-be-hacked/scripts/toolkit.py stats` to check the installed snapshot or
`python skills/how-could-i-be-hacked/scripts/toolkit.py verify` to check its integrity.
[Command reference](skills/how-could-i-be-hacked/references/workflow.md) · [Report format](skills/how-could-i-be-hacked/references/report-format.md) · [Library format](skills/how-could-i-be-hacked/library/README.md)

[Offline iteration protocol](skills/how-could-i-be-hacked/references/iteration.md) · [Library publication audit](skills/how-could-i-be-hacked/references/workflow.md#publication-audit)

## Security and license

Report security or privacy issues through the channel described in the [security policy](SECURITY.md).

SandHive’s original skill, scripts, documentation, and library materials are available under the
[MIT License](LICENSE). Third-party materials remain subject to their original license terms.

## Contact

[SandHive on GitHub](https://github.com/sandhiveio) · [SandHive website](https://sandhive.io) · [@sandhive on Telegram](https://t.me/sandhive)

## Star History

<a href="https://www.star-history.com/?repos=sandhiveio%2Fhow-could-i-be-hacked&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=sandhiveio/how-could-i-be-hacked&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=sandhiveio/how-could-i-be-hacked&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=sandhiveio/how-could-i-be-hacked&type=date&legend=top-left" />
 </picture>
</a>
