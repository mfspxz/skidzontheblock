---
product: lucidota-core
node: adaption
status: 0
ninety_five: The training platform is deterministic where it reports. The runs themselves are the 5 percent, and none of them reached the win-rate target the platform was asked for — which is a 0, not a pass.
receipts: api:adaption list_autoscientist_runs
owner: Cute City
updated: 2026-12-05
---

# Adaption training

Three LoRA runs on the estate, downloaded, converted, and one of them is the
model answering in the demo.

## WHAT IT IS

Fine-tuning of a small open model on three corpora drawn from the estate,
driven through the Adaption platform's automated run API. The adapters were
downloaded, decompressed, converted to GGUF, and loaded by the local model
server. api:adaption list_autoscientist_runs

## HOW TO RUN

The runs were launched and polled through the Adaption MCP tools, not from a
script in this repo. The artefacts they produced are on disk:

```
C:\Users\user\northstar\compression\
  code_run\          adapter + trainer state
  legal_run\         adapter + trainer state
  full_estate_run\   adapter + trainer state
  code_lora.gguf
  full_estate_lora.gguf
```

## PROOF

### The three runs, as the platform records them

api:adaption list_autoscientist_runs

| Run | Dataset | Rows | Best win rate | Receipt |
|---|---|---|---|---|
| `17d3fddc` | `code_estate` | 8,000 | 0.5027 | api:adaption list_autoscientist_runs |
| `d9ce3586` | `code_estate_full` | 16,778 | 0.4543 | api:adaption list_autoscientist_runs |
| `a84bbeac` | `legal_estate` | 1,004 | 0.2679 | api:adaption list_autoscientist_runs |

All three have status `succeeded`, one iteration each, on `Qwen/Qwen3.5-4B`.
api:adaption list_autoscientist_runs

Every run used the same shape: LoRA, rank 16, alpha 32, one epoch, cosine
schedule, `train_on_inputs` false. api:adaption list_autoscientist_runs

### The target was not met

Every run was launched with a target win rate of 0.7. The best of the three
reached 0.5027. None of them hit the bar they were asked to clear.
api:adaption list_autoscientist_runs

That is why this page is a 0 and not a +1. The runs completed; the objective
did not. api:adaption list_autoscientist_runs

### The local training record

Each run directory carries a trainer state with the full loss history.
file:C:\Users\user\northstar\compression\full_estate_run\trainer_state.json

| Run directory | Steps | Final eval loss | Receipt |
|---|---|---|---|
| `code_run` | 24 | 0.9355 | counted:file:code_run/trainer_state.json |
| `full_estate_run` | 34 | 0.8190 | counted:file:full_estate_run/trainer_state.json |
| `legal_run` | 25 | 2.1504 | counted:file:legal_run/trainer_state.json |

counted:log_history in each run's file:trainer_state.json

The legal run's loss is the highest of the three and its win rate the lowest;
the two records agree about which corpus was hardest.
api:adaption list_autoscientist_runs

### The download gotcha

The adapter archives are zstd streams wearing a `.tgz` extension. The magic
bytes are `28b52ffd`, not the gzip `1f8b`. Decompress with zstd before
converting. measured:magic bytes of the first 8 bytes of each archive

### What shipped

- Two converted adapters: `code_lora.gguf` and `full_estate_lora.gguf`, both
  84,952,320 bytes. counted:file sizes on disk
- The two files are different adapters despite the identical size.
  measured:md5 of each file
- The adapter answering in the demo is the full-estate one.
  log:C:\Users\user\northstar\compression\llama-server.log

## GAPS

- **No run reached its target win rate.** The bar was 0.7; the best was
  0.5027. api:adaption list_autoscientist_runs
- **There is no `legal_lora.gguf`.** The legal adapter was trained and
  downloaded but never converted to GGUF, so it is not loadable by the model
  server. counted:files in file:C:\Users\user\northstar\compression
- **A second `legal_estate` dataset exists and was never trained on.** It
  carries 421 rows against the 1,004-row one that was used.
  api:adaption list_datasets
- **Two alpaca imports and one invented dataset are in mixed states.** One
  alpaca import succeeded at 52,002 rows, one is awaiting input, one failed;
  `personal_estate_instruct` is still pending. api:adaption list_datasets
- **The win rate is a platform metric whose definition is not in this repo.**
  It is reported, not explained here.
- **No quality evaluation of the merged model is recorded.** The scores above
  are training-time metrics, not a judgement of the answers.

## RECEIPTS

- api:adaption list_autoscientist_runs — the three runs, their datasets,
  their hyper-parameters, their target and their best win rates.
- api:adaption list_datasets — row counts and statuses for every dataset,
  including the ones never trained on.
- counted:file:trainer_state.json in each of the three run directories — step
  counts and final eval losses.
- measured:magic bytes `28b52ffd` on the adapter archives — zstd, not gzip.
- measured:md5 of `code_lora.gguf` and `full_estate_lora.gguf` — distinct.
- log:C:\Users\user\northstar\compression\llama-server.log — the full-estate
  adapter is the one loaded.
