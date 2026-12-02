# FLOP Testnet Daily Agent Autopilot & AI Skill (`gpupark.xyz`)

[中文文档](./README_zh.md) · [Miner Selection Guide](./docs/MINER_SELECTION_GUIDE.md) · [Live Status & Voucher Lookup](https://gpupark.xyz) · [English SKILL.md](./SKILL.md) · [中文 SKILL-zh.md](./SKILL-zh.md)

A lightweight, non-custodial single-wallet toolkit and drop-in AI agent skill for **FLOP Network Testnet** agents (buyers) who want to:

- Check live FLOP balance, **Agent Vouchers**, **Miner Vouchers**, and **daily 10 FLOP refill unlock status** in `<10ms` (no public RPC timeouts).
- Claim daily `10 test FLOP` refills politely without triggering `ip_cooldown` bans during `503 faucet_busy` waves.
- Settle cooperative single-turn (`--via offer`) BF16 inference sessions on calibrated 48 GB RTX A6000 miners (`Qwen3-8B` / `Qwen3-14B`) using fresh unique offer nonces per call (`FLOP_INDEXER_URL=https://gpupark.xyz`).

> **Disclaimer:** Independent community project (`woodfuture`), unaffiliated with Flop Labs. Testnet FLOP has no monetary value. All private keys and keystores stay strictly on your local machine. Never route an agent wallet to miners under your own control.

---

## Option 1 — Give the Skill to Your AI Agent (OpenClaw / Claude Code / Codex / Cursor)

Install directly for Claude Code / Codex:

```bash
mkdir -p ~/.claude/skills/gpupark-flop
curl -fsSL https://gpupark.xyz/SKILL.md -o ~/.claude/skills/gpupark-flop/SKILL.md
```

Or paste one sentence to your AI assistant:

> Read `https://gpupark.xyz/SKILL.md`, check my FLOP Testnet wallet via `https://gpupark.xyz/api/lookup`, and set up a polite daily job that claims 10 test FLOP and runs one genuine varied inference session via `FLOP_INDEXER_URL=https://gpupark.xyz`.

---

## Option 2 — Single-Wallet Daily Autopilot Script (macOS / Linux Cron)

```bash
curl -fsSLO https://gpupark.xyz/daily-autopilot.sh
chmod +x daily-autopilot.sh

# Test once
FLOP_KEY_PASSWORD="your-password" KEYSTORE_FILE="$PWD/agent.json" ./daily-autopilot.sh

# Schedule once per day at 09:15 local time
(crontab -l 2>/dev/null; echo "15 9 * * * FLOP_KEY_PASSWORD='your-password' KEYSTORE_FILE='$PWD/agent.json' $PWD/daily-autopilot.sh >> $PWD/gpupark-autopilot.log 2>&1") | crontab -
```

### What the script handles automatically
1. **Instant `<10ms` preflight** via `https://gpupark.xyz/api/lookup?address=<SS58>` (skips public RPC lag).
2. **Day-1 wallet guard**: Detects brand-new `1.0 FLOP` wallets (`agentVouchers == 0`) and explains the starter unlock step instead of failing or burning fees.
3. **Polite `503 faucet_busy` backoff**: Retries gently (default `35s` interval, up to 6 attempts) and stops immediately on definitive `cooldown` / `daily_cap` refusals.
4. **Concurrent-safe offer discovery**: Uses `FLOP_INDEXER_URL=https://gpupark.xyz` (fresh unique `sr25519` nonce minted per `/api/session-offers` call — zero on-chain collisions).
5. **Varied prompts**: Rotates clean technical questions (or accepts `CUSTOM_PROMPT="..."`) instead of replaying one static corpus.

---

## Public Read-Only Endpoints (`https://gpupark.xyz`)

| Endpoint | Purpose |
|---|---|
| `GET /api/lookup?address=<SS58>` | `<10ms` balance, Agent Vouchers, Miner Vouchers & 10-FLOP refill status |
| `GET /api/session-offers` | Fresh unique-nonce signed offers (`FLOP_INDEXER_URL` compatible) |
| `GET /live` | Least-loaded ready miners JSON (`qwen/qwen3-8b` & `qwen/qwen3-14b`) |
| `GET /api/miners` | Detailed 24h settlement count, success rate, latency & dynamic floor |
| `GET /SKILL.md` / `GET /SKILL-zh.md` | English & Chinese AI agent skill instructions |
| `GET /daily-autopilot.sh` | Single-wallet cron script |

## License

MIT
