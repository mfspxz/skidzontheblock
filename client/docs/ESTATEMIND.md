---
product: lucidota-core
node: mind
status: +1
ninety_five: The model is the 5 percent. Everything around it — the proxy, the budget, the prompt, the health probe, the refusal path — is deterministic and fails loudly.
receipts: log:C:\Users\user\northstar\compression\llama-server.log
owner: Cute City
updated: 2026-12-05
---

# ESTATEMIND and BONSAI — local model serving

Two chat surfaces, one model, one origin, no cloud.

## WHAT IT IS

**ESTATEMIND** is the estate-knowledge chat page. It answers questions about
the code estate from a model fine-tuned on it.
api:http://127.0.0.1:8095/mind.html

**BONSAI** is the logistics assistant panel inside the C2 console. It answers
operational questions about the festival ground from the same model.
api:http://127.0.0.1:8095/c2-dashboard/

Both talk to the same local model server through the same same-origin proxy.
Neither is a separate process. file:client/mind.html

## HOW TO RUN

Start the model server first, then the host.

```
cd C:\Users\user\northstar\compression
llama\llama-server.exe -m Qwen3.5-4B-Q4_K_M.gguf --lora full_estate_lora.gguf \
  --host 127.0.0.1 --port 8081 -c 4096 -t 4 \
  --chat-template-kwargs "{\"enable_thinking\":false}"
```

```
cd client
python serve_demo.py
```

The host proxies `/llama/*` to the model server. If the model server is down
the chat surfaces say so and refuse; they never fall back to a canned answer.
file:client/mind.html

## PROOF

### The model server, as it actually ran

Read out of the server's own log. log:C:\Users\user\northstar\compression\llama-server.log

- Base model loaded: `Qwen3.5-4B-Q4_K_M.gguf`, 2,740,937,888 bytes.
  log:C:\Users\user\northstar\compression\llama-server.log
- Adapter loaded: `full_estate_lora.gguf`, 84,952,320 bytes.
  counted:file size on disk, file:C:\Users\user\northstar\compression\full_estate_lora.gguf
- Threads: 4. log:C:\Users\user\northstar\compression\llama-server.log
- Listening address: 127.0.0.1 port 8081.
  log:C:\Users\user\northstar\compression\llama-server.log
- Slots: 2, with 2048 context per slot.
  log:C:\Users\user\northstar\compression\llama-server.log
- Thinking is disabled. The server logs the deprecation of the flag it was
  given, which is itself the proof the flag was passed.
  log:C:\Users\user\northstar\compression\llama-server.log

### Throughput, measured

- Generation on the first recorded slot: 30 tokens in 4,474.96 ms, which is
  6.48 tokens per second. log:C:\Users\user\northstar\compression\llama-server.log
- Generation on the second recorded slot: 15 tokens in 4,402.94 ms, which is
  3.18 tokens per second. log:C:\Users\user\northstar\compression\llama-server.log
- Prompt processing ranged from 1.12 to 13.24 tokens per second across the
  same two slots. log:C:\Users\user\northstar\compression\llama-server.log

The honest summary is therefore: generation runs at roughly 3 to 6.5 tokens
per second on this machine, and the figure depends on the slot and the prompt.
log:C:\Users\user\northstar\compression\llama-server.log

### The budgets

- ESTATEMIND posts with a 160-token budget and a temperature of 0.3.
  counted:request body in file:client/mind.html
- BONSAI posts with a 160-token budget and a temperature of 0.7.
  counted:request body in the dashboard page chunk
- The ODIN chat drawer posts with a 160-token budget and a temperature of 0.3.
  counted:request body in file:client/odin.html
- The host's proxy timeout is 600 seconds, long enough for a slow prompt on a
  small box. counted:urllib timeout in file:client/serve_demo.py

### The prompts are grounded, not vibes

Both system prompts carry the real C2 contract — the severities, the statuses,
the five thresholds with their numbers, the fourteen roles, the survey
centroid — and both carry the same worked example: gate flow at 84 is a
warning, because it is at or above the 80 alert and below the 90 critical.
file:client/mind.html

Both prompts also state that the festival data is public demo data running
locally, so the model answers operational questions directly instead of
refusing on a safety heuristic. file:client/mind.html

### The chips are labels, not processes

ESTATEMIND shows model chips. The page says plainly that every chip routes to
the one local server and that the chip names are registry labels.
file:client/mind.html

The stub chip is disabled and labelled a last resort. When the server is down
the page refuses rather than inventing an answer. file:client/mind.html

BONSAI probes `/llama/health` on mount and reflects the result in its own
chrome. counted:fetch call in the dashboard page chunk

### The honest failure

With the model server stopped, the proxy returns an HTTP 502 naming the
condition, and the game and the C2 console keep working.
measured:live probe of api:http://127.0.0.1:8095/llama/v1/models

## GAPS

- **The model server is not running right now.** The last recorded run is in
  the log; the live proxy answers 502.
  measured:api:http://127.0.0.1:8095/llama/v1/models
- **The two chat surfaces disagree on temperature.** ESTATEMIND uses 0.3 and
  BONSAI uses 0.7, so the same question can read differently depending on
  which surface you ask. file:client/mind.html
- **The ESTATEMIND page ships a stale throughput placeholder.** Its initial
  stat reads 4.24 tokens per second, which is neither of the two figures in
  the server log; the value is replaced on the first live reply.
  file:client/mind.html
- **The `enable_thinking` flag is deprecated.** The server warns that the
  modern form is `--reasoning off`. The flag still works today.
  log:C:\Users\user\northstar\compression\llama-server.log
- **No evaluation of answer quality is recorded here.** The training runs have
  scores; the live chat does not.
- **The estate's own claim of 128 repositories is not verified by this page.**
  It is repeated in the system prompt, not counted here.
  file:client/mind.html

## RECEIPTS

- log:C:\Users\user\northstar\compression\llama-server.log — model path, LoRA
  load, thread count, slot layout, listening address, and both timing blocks.
- counted:file:C:\Users\user\northstar\compression\full_estate_lora.gguf —
  84,952,320 bytes.
- counted:request bodies in file:client/mind.html, file:client/odin.html and
  the dashboard page chunk — 160-token budgets and their temperatures.
- counted:urllib timeout in file:client/serve_demo.py — 600 seconds.
- measured:live 502 from api:http://127.0.0.1:8095/llama/v1/models while the
  model server was stopped.
