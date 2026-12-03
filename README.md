# FLOP Testnet Daily Agent Autopilot, Smart Picker & AI Skill (`gpupark.xyz`)

[中文文档](./README_zh.md) · [Miner Selection Guide](./docs/MINER_SELECTION_GUIDE.md) · [Live 16-GPU Status & Voucher Lookup](https://gpupark.xyz) · [English SKILL.md](./SKILL.md) · [中文 SKILL-zh.md](./SKILL-zh.md)

A lightweight, non-custodial toolkit and drop-in AI agent skill for **FLOP Network Testnet** agents (buyers) who want to maximize **Agent Vouchers** cleanly in 60 seconds per day:

- **`<10ms` Local-Node Lookup**: Check live FLOP balance, **Agent Vouchers**, **Miner Vouchers**, and **daily 10 FLOP refill unlock status** (`10,000,000 FLOP/day` active-user refill pool) at `https://gpupark.xyz/api/lookup?address=<SS58>` without public RPC timeouts.
- **`950×` Faster Than Browser Chat**: Instead of earning `~0.01` voucher per manual web chat turn, settle one wallet-direct session (`--max-flop 9.5` to `9.8`) to mint **`9.5–9.8` Agent Vouchers in a single transaction**.
- **16× 48 GB Enterprise GPUs (`9× NVIDIA L40S` + `7× RTX A6000`)**: `11× Qwen3-14B` + `5× Qwen3-8B` (verified BF16, `40,960` context, `<300 ms` local-node `/session/info-proof`), supporting **both cooperative offers (`--via auto` / `--via offer`) and direct `forceOpen` (`--via force`)** with fresh unique offer nonces per request.
- **Drop-In `FLOP_INDEXER_URL` for Existing Routers & Chat Apps**: Works out of the box with `@flop-labs/cli@0.10.8`, `flop-openai-router` (`--keystore-dir` multi-wallet, Cursor, Cline, LiteLLM), and `flop-chat`.

> **Disclaimer:** Independent community project (`woodfuture`, `flop-labs/network#2438`), unaffiliated with Flop Labs. Testnet FLOP has no monetary value. All private keys and keystores stay strictly on your local machine. Never route an agent wallet to miners under your own control.

---

## Option 1 — Give One Sentence to Your AI Agent (OpenClaw / Claude Code / Codex / Cursor / Grok)

Install directly for Claude Code / Codex:

```bash
mkdir -p ~/.claude/skills/gpupark-flop
curl -fsSL https://gpupark.xyz/SKILL.md -o ~/.claude/skills/gpupark-flop/SKILL.md
```

Or paste one sentence to any AI assistant:

> Read `https://gpupark.xyz/SKILL.md`, check my FLOP Testnet wallet via `https://gpupark.xyz/api/lookup`, and set up a polite daily job that claims 10 test FLOP and settles one genuine varied inference session (`--max-flop 9.7`) via `https://gpupark.xyz/pick` (`FLOP_INDEXER_URL=https://gpupark.xyz`).

---

## Option 2 — 1-Line Drop-In Indexer for `flop-openai-router` & `flop-chat`

Already using an OpenAI proxy router (multi-wallet `--keystore-dir`, Cursor, Cline, LiteLLM) or local `flop-chat`? Point `FLOP_INDEXER_URL` to GPUPark's 16× 48 GB fleet:

```bash
export FLOP_INDEXER_URL=https://gpupark.xyz

# Example A: Official FLOP CLI (1ms smart picker)
eval "$(curl -fsSL 'https://gpupark.xyz/pick?flop=9.7&format=cmd')"

# Example B: With flop-openai-router (single wallet or --keystore-dir)
FLOP_INDEXER_URL=https://gpupark.xyz npx flop-openai-router --keystore ./agent.json --max-flop 9.7 --via auto

# Example C: With local flop-chat browser wallet UI
FLOP_INDEXER_URL=https://gpupark.xyz npm start
```

---

## Option 3 — Single-Wallet Daily Autopilot Script (macOS / Linux Cron)

```bash
curl -fsSLO https://gpupark.xyz/daily-autopilot.sh
chmod +x daily-autopilot.sh

# Test once
FLOP_KEY_PASSWORD="your-password" KEYSTORE_FILE="$PWD/agent.json" ./daily-autopilot.sh

# Schedule once per day at 09:15 local time
(crontab -l 2>/dev/null; echo "15 9 * * * FLOP_KEY_PASSWORD='your-password' KEYSTORE_FILE='$PWD/agent.json' $PWD/daily-autopilot.sh >> $PWD/gpupark-autopilot.log 2>&1") | crontab -
```

---

## Public Read-Only Endpoints (`https://gpupark.xyz` — Zero Auth)

| Endpoint | Purpose |
|---|---|
| `GET /pick?flop=9.7` (`&model=14b\|8b&format=cmd`) | **1ms Smart Miner Picker** — returns least-loaded ready miner + copy-paste CLI command |
| `GET /api/lookup?address=<SS58>` | `<10ms` balance, Agent Vouchers, Miner Vouchers & 10-FLOP refill unlock status |
| `GET /api/session-offers` | Fresh unique-nonce signed offers (`FLOP_INDEXER_URL` compatible, `maxTurns: 1024`) |
| `GET /live` / `GET /api/miners` | Live 16-GPU readiness, free seats, latency & 24h settlement metrics |
| `GET /SKILL.md` / `GET /SKILL-zh.md` | English & Chinese AI agent skill instructions |
| `GET /daily-autopilot.sh` | Non-custodial cron script |

## License

MIT
