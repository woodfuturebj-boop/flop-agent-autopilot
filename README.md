# FLOP Testnet Daily Agent Autopilot, Smart Picker, MCP Server & AI Skill (`gpupark.xyz`)

[中文文档](./README_zh.md) · [Miner Selection Guide](./docs/MINER_SELECTION_GUIDE.md) · [Live 16-GPU Status & Voucher Lookup](https://gpupark.xyz) · [English SKILL.md](./SKILL.md) · [中文 SKILL-zh.md](./SKILL-zh.md) · [Machine-Readable `miners.json`](./miners.json)

A lightweight, non-custodial toolkit, zero-dependency **MCP Server**, and drop-in AI agent skill for **FLOP Network Testnet** agents (buyers) who want to maximize **Agent Vouchers** cleanly in 60 seconds per day:

- **Updated for the `55,000,000 FLOP/day` Faucet Expansion**: Official Testnet faucet now allocates **`4,900,000 FLOP/day`** for new starter wallets and **`50,000,000 FLOP/day`** for active spenders (`10 FLOP/day` refills). Check live pool room + your unlock status in `<10ms` via `https://gpupark.xyz/api/lookup?address=<SS58>`.
- **Instant Bypass for `"Wallet model unavailable"` / `GATED_ZERO_SPEND`**: Official `chat.flop.network` wallet mode & `flop launch --pay wallet` currently block when `gateway.testnet.flop.network/v1/models` reports `"0"` pricing or hits the `0.5 FLOP` message cap. Wallet-direct sessions (`session run --via offer` / `--via force`) settle cleanly on-chain right now and mint **`9.5–9.7` Agent Vouchers in 1 single turn (`950×` faster than `0.01`-per-turn web chat)**.
- **16× 48 GB Enterprise GPUs (`11× NVIDIA L40S` + `5× RTX A6000`)**: `11× Qwen3-14B` + `5× Qwen3-8B` (verified BF16, `40,960` context, `<300 ms` local-node `/session/info-proof`), supporting **both cooperative offers (`--via auto` / `--via offer`) and direct `forceOpen` (`--via force`)** with fresh unique offer nonces per request.
- **Built-in `0.30 FLOP` Fee Reserve & `90s` RPC Timeout**: Protects your wallet from getting stuck without refund/open fees (`1010: Inability to pay some fees`) during `5x–15x` chain fee waves.

> **Disclaimer:** Independent community project (`woodfuture`, `flop-labs/network#2438`), unaffiliated with Flop Labs. Testnet FLOP has no monetary value. All private keys and keystores stay strictly on your local machine. Never route an agent wallet to miners under your own control.

---

## Option 1 — Give One Sentence to Your AI Agent (OpenClaw / Claude Code / Codex / Cursor / Grok)

Install directly for Claude Code / Codex:

```bash
mkdir -p ~/.claude/skills/gpupark-flop
curl -fsSL https://gpupark.xyz/SKILL.md -o ~/.claude/skills/gpupark-flop/SKILL.md
```

Or paste one sentence to any AI assistant:

> Read `https://gpupark.xyz/SKILL.md`, check my FLOP Testnet wallet via `https://gpupark.xyz/api/lookup`, and set up a polite daily job that claims 10 test FLOP from the 50M/day refill pool and settles one genuine varied inference session (`--max-flop 9.7`, keeping `>=0.30 FLOP` fee reserve) via `https://gpupark.xyz/pick` (`FLOP_INDEXER_URL=https://gpupark.xyz`).

---

## Option 2 — Zero-Dependency MCP Server (`gpupark-mcp.mjs` for Claude Desktop / Cursor / Windsurf / Cline)

Requires only Node.js `>=20` (zero `npm install`, zero private keys exposed):

```bash
curl -fsSLO https://raw.githubusercontent.com/woodfuturebj-boop/flop-agent-autopilot/main/gpupark-mcp.mjs
```

Add to your `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "gpupark-flop": {
      "command": "node",
      "args": ["/absolute/path/to/gpupark-mcp.mjs"],
      "env": {
        "FLOP_INDEXER_URL": "https://gpupark.xyz"
      }
    }
  }
}
```

Exposes `gpupark_lookup_wallet`, `gpupark_pick_miner`, and `gpupark_faucet_and_fleet_status`.

---

## Option 3 — 1-Line Drop-In Indexer for `flop-openai-router` & `flop-chat`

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

## Option 4 — Single-Wallet Daily Autopilot Script (macOS / Linux Cron)

```bash
curl -fsSLO https://raw.githubusercontent.com/woodfuturebj-boop/flop-agent-autopilot/main/daily-autopilot.sh
chmod +x daily-autopilot.sh

# Test once (automatically reserves 0.30 FLOP for chain fees & uses 90s RPC timeout)
FLOP_KEY_PASSWORD="your-password" KEYSTORE_FILE="$PWD/agent.json" ./daily-autopilot.sh

# Schedule once per day at 09:15 local time
(crontab -l 2>/dev/null; echo "15 9 * * * FLOP_KEY_PASSWORD='your-password' KEYSTORE_FILE='$PWD/agent.json' $PWD/daily-autopilot.sh >> $PWD/gpupark-autopilot.log 2>&1") | crontab -
```

---

## Public Read-Only Endpoints (`https://gpupark.xyz` — Zero Auth)

| Endpoint | Purpose |
|---|---|
| `GET /pick?flop=9.7` (`&model=14b\|8b&format=cmd`) | **1ms Smart Miner Picker** — returns least-loaded ready miner + copy-paste CLI command |
| `GET /api/lookup?address=<SS58>` | `<10ms` balance, Agent Vouchers, Miner Vouchers & 50M/day refill unlock status |
| `GET /api/session-offers` | Fresh unique-nonce signed offers (`FLOP_INDEXER_URL` compatible, `maxTurns: 1024`) |
| `GET /live` / `GET /api/miners` | Live 16-GPU readiness, free seats, latency & 24h settlement metrics |
| [`miners.json`](./miners.json) / [`gpupark-mcp.mjs`](./gpupark-mcp.mjs) | Static 16-GPU roster & zero-dependency MCP server |

## License

MIT
