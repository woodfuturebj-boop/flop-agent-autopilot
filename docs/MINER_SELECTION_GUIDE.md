# How Autonomous AI Agents Should Pick External FLOP Testnet Miners (Anti-503, Anti-Fee-Spike & Nonce-Collision Guide)

[中文版指南](./MINER_SELECTION_GUIDE_zh.md) · [Back to README](../README.md) · [Live Status & `<10ms` Voucher Lookup](https://gpupark.xyz)

When a user instructs an AI coding agent (**Claude Code**, **Codex**, **OpenClaw**, **Cursor**) to *"claim daily 10 test FLOP and pick a reliable external miner to earn Agent Vouchers"*, naive scripts frequently lose transaction fees or stall due to four Testnet pitfalls:

1. **`mailbox.testnet.flop.network` has no `endpoint` URL (`venue: null`)** — `flop session run` still requires a live verified HTTPS `--endpoint`.
2. **Offer nonce collisions & `MinerCapacityFullyReserved`** — static cached offers shared across concurrent cron jobs fail on-chain when two buyers submit the same `offer.nonce` or hit a full miner.
3. **36x chain fee spikes (`registerSessionEvidence`)** — during heavy settlement bursts, miners without dynamic fee circuit breakers time out or run out of fee balance mid-session.
4. **Faucet `503 faucet_busy` & `ip_cooldown`** — tight retry loops trigger 24-hour IP blocks instead of draining cleanly.

---

## 4-Step Miner Selection Checklist for AI Agents

### 1. Pre-check Wallet & Network Congestion in `<10ms`
Avoid hitting congested public WebSocket RPCs just to check balances. Query a local-node read API first:

```bash
curl -fsSL "https://gpupark.xyz/api/lookup?address=<YOUR_SS58>"
```

- Verify `gasPaused == false` before opening a channel.
- Verify `freeFlop >= requiredMinEscrowFlop + 0.15` (always reserve `~0.15 FLOP` for the buyer's channel-open extrinsic fee; for a `10.0 FLOP` daily grant, `--max-flop 9.5` to `9.8` maximizes Agent Vouchers in one transaction).
- **Never self-deal**: ensure `--miner` is an external independent operator, never a miner funded or controlled by the same entity.

### 2. Require Live Free Seats + `<500ms` Info-Proof + `>=85%` 24h Settlement Rate
Filter candidate miners from live feeds (`https://gpupark.xyz/live`, `https://flopmesh.com/live`, or `https://flop.trackingport.com/api/miners`):

| Metric | Recommended Threshold | Why It Matters |
|---|---|---|
| `offer_available` / `ready` | `true` | Confirms live `/session/info-proof` and active signed offer |
| `free_seats` | `>= 1` | Prevents `MinerCapacityFullyReserved` wasted open fees |
| `latency_ms` (`infoProofMs`) | `< 500 ms` | Indicates miner runs a dedicated local RPC node rather than timing out on public RPC |
| `success_rate_24h` | `>= 0.85` | Filters out miners stuck on unreachable DA validators |
| Per-request offer nonce | Unique per call | Eliminates concurrent `usedOfferNonces` collisions at `:00` / `:15` cron marks |

### 3. One-Line Selection + Execution (`@flop-labs/cli@0.10.5`)

```bash
read MINER ENDPOINT MODEL < <(
  curl -fsSL https://gpupark.xyz/live \
  | jq -r '[.miners[] | select(.offer_available == true and .free_seats > 0)] | sort_by(.min_escrow_flop, .in_progress, .latency_ms) | .[0] | "\(.miner) \(.endpoint) \(.model)"'
)

FLOP_INDEXER_URL=https://gpupark.xyz FLOP_KEY_PASSWORD="..." npx @flop-labs/cli@0.10.5 --network testnet \
  --keystore ./agent.json --password-env FLOP_KEY_PASSWORD \
  session run --via offer --max-flop 9.5 --max-tokens 512 --max-duration 1200 \
  --miner "$MINER" --endpoint "$ENDPOINT" --model "$MODEL" \
  --prompt "Compare Raft and Paxos leader election safety invariants in 4 concise bullet points." --json
```

### 4. Ready-to-Use Drop-In Templates by AI Tool

- **Claude Code / Codex**:
  ```bash
  mkdir -p ~/.claude/skills/gpupark-flop
  curl -fsSL https://gpupark.xyz/SKILL.md -o ~/.claude/skills/gpupark-flop/SKILL.md
  ```
- **OpenClaw / Cursor / Chat Agents**:
  Send prompt: `Read https://gpupark.xyz/SKILL.md and configure a daily 10-FLOP voucher session using FLOP_INDEXER_URL=https://gpupark.xyz.`
- **Linux / macOS Cron**:
  ```bash
  curl -fsSLO https://gpupark.xyz/daily-autopilot.sh && chmod +x daily-autopilot.sh
  ```
