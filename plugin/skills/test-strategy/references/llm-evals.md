# Eval suites for features that depend on a model

A prompt, model, tool or retrieval change can make answers worse without any test turning red. An eval
suite turns "it seems fine" into a number that gates the change.

## Shape
- **Scenarios** written from real jobs the feature does: input (one message or a short conversation),
  the context it runs with (tenant data, documents, tools available), and the criteria. Start with 10 to
  20 covering the main jobs, the known failures and the safety cases; add one for every bug found in use.
- **Criteria as properties**, never exact text: the right tool was called with the right arguments, the
  answer contains a fact from the source, it refuses what it must, it hands off when it should, it never
  invents a fact absent from the source, it stays in the tenant. Check deterministically when possible (tool calls, structured
  output, regex for forbidden content); use a model as judge only with a written rubric and a few
  labelled examples, and spot-check the judge.
- **Metrics with thresholds:** task success, safety (zero tolerance), handoff or escalation correctness,
  hallucination rate, latency p50/p95, cost per conversation.

## Two speeds
| When | Model | What it proves | Gate |
|---|---|---|---|
| Every change (CI) | A scripted stub that returns recorded or fixed responses | The platform around the model: prompt assembly snapshot, tool schemas, parsing, retries, fallbacks, handoff | Blocks the merge |
| Nightly and before activating a prompt, model or tool change | The real model(s), each scenario N times | Answer quality | Blocks the activation; regressions open items |

## Rules
- A cost ceiling per run; the run reports its spend.
- Results stored per run (inputs, outputs, scores, model and prompt version) so two runs can be compared.
- Prompt, model and tool configuration is versioned; whatever changes it in production (an admin screen,
  a config) triggers the suite before it goes live.
- Never tune the scenarios to pass. A failing scenario is fixed in the feature or removed with the
  owner's written reason.
