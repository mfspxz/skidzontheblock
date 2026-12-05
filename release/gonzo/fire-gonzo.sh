#!/bin/bash
# GONZO-TWIN: one governed Mistral Large 4 shot per lane (packet-specified model).
# No --max-tokens: operator no-cap rule for generative one-shots overrides the packet's budget defaults.
cd /home/hatch/workspace/skidz-release-v16
for f in release/gonzo/packets/M*.md; do
  n=$(basename "$f" .md | cut -d- -f1)
  setsid nohup /home/hatch/workspace/skills/nvidia-nim/bin/nvidia-nim-governed \
    --model mistralai/mistral-large-4-1t-a52b \
    --deadline-s 3600 --verify-budget-s 1800 \
    --trigger-reason "GONZO-TWIN $n, operator order Dec 4 22:26 MST FULL STEAM AHEAD: digital gonzo twin packet, provisional lane on pinned release-v16 base, integration blocked on EPIC2 validation" \
    --prompt-file "$f" >> "release/gonzo/logs/$n.log" 2>&1 < /dev/null &
  echo "fired $n pid $! file $f"
  sleep 5
done
echo "ALL 10 GONZO LANES FIRED"
