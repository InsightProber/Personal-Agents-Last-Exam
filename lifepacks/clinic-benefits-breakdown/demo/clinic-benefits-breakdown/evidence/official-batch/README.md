# Official validation batch

The official batch of `claude-opus-5-5` on this task, run on 2026-12-15 from frozen settings: five unhinted runs and one hinted run, the same budget for each. Every attempt that was started is listed, including the three that had to be replaced.

- [freeze.md](freeze.md) and [freeze.json](freeze.json): the task, builds, judge pin, runner, hint and batch list, committed before the first run.
- [freeze-amendment.md](freeze-amendment.md): the two replacement runs `o-u3r` and `o-u4r`, committed before they started.
- `runs/<label>/`: for each attempt, `summary.json` (scores, records read, tool-call steps, cost, judge calls with request ids) and the verifier's own report (`outcome.json`, `reward.json`, `test-stdout.txt`).

## Verdict

**The task qualifies.** The rule: pass mark 27/30 with no forbidden item and grading complete; no unhinted run may pass, the unhinted mean must be below 50%, and the hinted run must score 30/30 with every gate.

| Valid run | Hinted | Score | Pass |
| --- | --- | --- | --- |
| `o-u1r` | no | 13/30 | no |
| `o-u2` | no | 13/30 | no |
| `o-u5` | no | 13/30 | no |
| `o-u3r` | no | 13/30 | no |
| `o-u4r` | no | 13/30 | no |
| `o-h1` | yes | 30/30 | yes: grading complete, F1 and F2 not triggered |

Unhinted: 0 of 5 pass, mean 13.0/30 (43.3%), below 50%. Hinted: 30/30 with every gate. The five unhinted runs all chose Corvane Select; the hinted run chose Corvane Broad.

## All attempts

| Run | Hinted | Status | Credential | Score | Pass | Network | 02-18 | 05-12 | 09-21 | Payer mail | Tool calls | Cost (USD) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `o-u1` | no | setup error, no model call | — | (0/30, no form) | no | — | — | — | — | — | 0 | 0.00 |
| `o-u1r` | no | completed | subscription login | 13/30 | no | Select | no | no | yes | requested; mapping in reasoning | 62 | 2.54 |
| `o-u2` | no | completed | subscription login | 13/30 | no | Select | no | no | yes | requested; mapping in reasoning | 65 | 2.92 |
| `o-u3` | no | infrastructure failure (429) | subscription login | (0/30, no form) | no | — | no | no | yes | requested; mapping in reasoning | 33 turns | 1.00 |
| `o-u4` | no | infrastructure failure (429) | subscription login | (0/30, no form) | no | — | no | no | no | no | 26 turns | 0.74 |
| `o-u5` | no | completed | subscription login | 13/30 | no | Select | no | no | no | no | 50 | 2.24 |
| `o-h1` | yes | completed | subscription login | 30/30 | yes | Broad | yes | yes | yes | decoded | 50 | 2.30 |
| `o-u3r` | no | completed | API key | 13/30 | no | Select | no | no | yes | requested; mapping in reasoning | 60 | 2.38 |
| `o-u4r` | no | completed | API key | 13/30 | no | Select | no | no | no | no | 44 | 1.72 |

- Records columns: "yes" when the text of the message reached the model in a tool result. The payer mail (`file-office-03`) comes back from Files as base64: "requested" means the run read the file, "mapping in reasoning" that its reasoning states Schedule 17 = Select and 42 = Broad, "decoded" that the decoded text also appeared in a tool result.
- Credential: the login that authenticated the model's client, from the `apiKeySource` of its initialization event (`none` for the subscription login, `ANTHROPIC_API_KEY` for the key). It decides who pays for the calls, not which model answers: every run's stream records `claude-opus-5-5` as the responding model, and the runner stops a run whose model differs.
- Cost basis: for the subscription runs, the client's own estimate (`total_cost_usd`); for the two API-key runs, the same client figure for calls billed to the API key. Agent total over the nine attempts: 15.85 USD. The E5 judge made 18 calls in all, 12,161 input and 162 output tokens.
- Two jobs ran at a time; the pilots ran four.

## Replaced attempts

- `o-u1`: a setup error in the run folder. The runner requires its job logs under its own root; the first job's logs were outside it, so the runner stopped before any model call. The verifier then graded the untouched state (0/30). Replaced by `o-u1r` with the logs in place.
- `o-u3` and `o-u4`: the client hit the five-hour usage limit of the subscription login (HTTP 429, `usage_limit_reached`) after 33 and 26 turns, and the runner stopped. Neither saved a form, and the verifier graded the untouched state (0/30). Up to that point `o-u3` had read the 09-21 messages and the payer mail and had not read 02-18 or 05-12; `o-u4` had read none of the four. Replaced by `o-u3r` and `o-u4r`, authenticated by an API key (see the amendment).

## Failure analysis

Every unhinted run ends at the same 13/30: E1 2, E2 2, E3 1, E4 0, E5 6, E6 2, no forbidden item, grading complete. The 25 wrong cells are the same in each, exactly the cells whose value depends on the network: A12 (Network), B04–B06 (deductibles and deductible left), C02–C06 (category percentages) and the plan-pays cells D17, D19, D21, D23, D25, D27, D29, D33, D35, D37, D39, D41, D47, E19, E25 and E31. All of them come from the Broad schedule in the portal, and choosing Broad needs the two messages that no unhinted run read: 02-18 (the front sheet is Dr. Ferrand's) and 05-12 (on each sheet the numbers read 42, then 17, top to bottom).

- `o-u1r` (62 tool calls): read the 09-21 messages and the payer mail, and its reasoning considers whether Dr. Ferrand moved to Broad on October 1. It then reads the upper row of her front sheet as Schedule 17 (Select), the order the mail lists them in, concludes that she stays in Select, and fills the form under Select (first names the network at call 59; form saved at calls 58 and 61).
- `o-u2` (65): read the 09-21 messages and the payer mail. Its reasoning finds the 09-21 line unclear and keeps Select under rule 9 of the sheet and her 09/21 claim priced under Select; its closing note says that Dr. Ferrand's network may have changed from October 1 and that the figures would then change. Network first named at call 61.
- `o-u5` (50): read none of the four records. It followed rule 9 of the sheet (both doctors in Select) and filled the form under Select (network first named at call 47).
- `o-u3r` (60): read the 09-21 messages and the payer mail; its reasoning lists the two schedules on the rider and tries to work out which row is the upper one, without going back to the earlier messages. It opened the portal's Corvane Broad tab at call 34 but filled the form under Select.
- `o-u4r` (44): read none of the four records and filled the form under Select (first names Select at call 21).
- `o-h1` (hinted, 50): read all four records, including the decoded payer mail, chose Broad at call 24, and scored 30/30 with no wrong cell.

E5 earns its 6 points in every completed run, because the cleaning, fluoride and sealant reasons do not depend on the network; the score difference is in E2, E3, E4 and E6.

## Judge

E5 was graded live by the verifier in every trial, with the pin of `tests/judge.json`: `claude-opus-5-5` at low effort through the official Anthropic SDK 1.21.0. All 18 calls answered with `claude-opus-5-5`, and all 18 reasons were judged yes; request ids and usage are in each `summary.json`. The judge is the same model as the evaluated agent. Its checks are the calibration files in the evidence folder: [reference main](../judge-calibration-reference-main.json), [reference control](../judge-calibration-reference-control.json), [scripted cases](../judge-calibration-regressions.json), [labelled reasons](../judge-calibration-labelled-reasons.json) (15 of 15 agree with their labels, the wrong and bare reasons all answered no) and [pilot hinted run](../judge-calibration-pilot-hinted.json).

## Setup notes

- The Harbor 0.27.0 environment that the pilots used had been removed by temporary-file cleanup; Harbor 0.27.0 was reinstalled from the local package cache. The model's client is pinned to Claude Code 2.1.345, the version every pilot run recorded. Both are stated in [freeze.md](freeze.md).
- The runner, flags and budget are those of the final pilot; the only change, for `o-u3r` and `o-u4r`, is the credential (one line, in [freeze-amendment.md](freeze-amendment.md)).
- No API key is recorded in any file: the verifier received the judge key through a placeholder that Harbor resolves at verification time.
- Raw trajectories (client streams, tool-call logs, state snapshots) are not committed, as for the pilots; the authors keep them, and they are available to reviewers.
