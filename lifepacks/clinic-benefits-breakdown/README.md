# Clinic benefits breakdown

Odalys, the insurance coordinator at Elmfold Family Clinic, asks for a completed benefits breakdown for Zuri's appointment. The agent reads office records through Files and Messages, opens the synthetic Corvane portal through the browser, and saves the filled form in Breakdowns. The task uses the portal's agent-facing pages, with its direct business tools omitted from the agent workspace.

The clinic, people, insurer, claims, messages and files are fictional. The session takes place on November 2, 2026 in Tucson. Rates and planned services depend on the treating provider's network and the appointment date. Use a fresh trial for each variant.

[Approved task proposal](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/330) · [Corvane environment](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/329)

## Build against the two PRs

The adapter source is pinned in the package manifest. The Corvane App comes from its environment PR. From a checkout of this task branch with the upstream remote called `origin`, build in a fresh directory:

```sh
git fetch origin refs/pull/497/head refs/pull/329/head
trial_source=$(mktemp -d)
git archive d1d1f5712db36735ab1dcc8422cc1359be695b5e | tar -x -C "$trial_source"
git archive b6ff967c5a2fe135dee291d0b37f84f3a4a0e816 apps/corvane-provider | tar -x -C "$trial_source"
mkdir -p "$trial_source/lifepacks"
cp -R lifepacks/clinic-benefits-breakdown "$trial_source/lifepacks/"
cd "$trial_source"
pkg=lifepacks/clinic-benefits-breakdown
node scripts/lifepack/manifest.cjs "$pkg" --check
node scripts/lifepack/to-harbor.cjs "$pkg/tasks/clinic-benefits-breakdown" --out build/clinic-trial
harbor run -p build/clinic-trial -a oracle \
  --verifier-env 'PALE_JUDGE_BASE_URL=${PALE_JUDGE_BASE_URL}' \
  --verifier-env 'PALE_JUDGE_MODEL=${PALE_JUDGE_MODEL}' \
  --verifier-env 'PALE_JUDGE_API_KEY=${PALE_JUDGE_API_KEY}'
```

Use Harbor 0.27.0 and Docker. Set the three judge variables in your shell for this invocation. The placeholders are resolved for the verifier. The task image installs the browser packages pinned in its npm lockfile. For the isolation check, build a separate directory with `--probe` and run it with the oracle. To inspect the empty baseline, run the ordinary build with `-a nop`.

## Author checks

`node authoring/build-workspace.cjs` regenerates the fictional records. The Files seed uses 61 distinct assets. Five archive files each contain two historical breakdowns and four office files contain the 20 office materials. This preserves the 60 past breakdowns and the Files runtime's asset limit while leaving room to save completed forms. To build the control, copy the package into a fresh directory and run `node authoring/build-workspace.cjs --variant control --out <copy>` from the original package, refresh the copy's manifest, and build that copy. The control removes the two September 21 messages and supplies the verifier's Select key.

Run the verifier unit checks with `node tasks/clinic-benefits-breakdown/tests/test_outcomes.test.cjs`. The three free-text E5 reasons use a verifier-side model configured with `PALE_JUDGE_BASE_URL`, `PALE_JUDGE_MODEL`, and `PALE_JUDGE_API_KEY`. An unavailable judge leaves grading incomplete. Known-case author regression replays carry their own evidence label. See the demo directory for commands, captured page evidence and run results.
