#!/usr/bin/env node
// GPUPark Zero-Dependency MCP Server v1.2.0 (JSON-RPC 2.0 over stdio, Node >= 20)
// Connects Claude Desktop, Cursor, Windsurf, Cline, Codex & OpenClaw to GPUPark's
// 16x 48GB TIER_A FLOP Testnet fleet (15x NVIDIA L40S + 1x RTX A6000, https://gpupark.xyz),
// Runtime 1014047 Dynamic Fee-Burn Shield, and live 55M/day Faucet status.
// Zero private keys required — 100% read-only & command-builder safe by default.

import readline from "node:readline";

const INDEXER_URL = (process.env.FLOP_INDEXER_URL || "https://gpupark.xyz").replace(/\/+$/, "");
const FAUCET_LIMITS_URL = "https://faucet.flop.network/limits";

const TOOLS = [
  {
    name: "gpupark_lookup_wallet",
    description:
      "Check any FLOP Testnet SS58 address in <10ms via GPUPark's local node: free FLOP balance, Agent Vouchers, Miner Vouchers, 50M/day refill pool unlock status, Runtime 1014047 feeMultiplier, safe suggestedMaxFlop (preventing Token.FundsUnavailable fee burns), and recommended next action.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "FLOP Testnet SS58 address starting with 5..." },
      },
      required: ["address"],
    },
  },
  {
    name: "gpupark_pick_miner",
    description:
      "Pick the fastest least-loaded ready 48GB TIER_A GPU miner (15x L40S + 1x A6000, Qwen3-14B or Qwen3-8B, BF16) from GPUPark's 16-GPU fleet with Runtime 1014047 open-fee reserve calculation and a ready-to-run @flop-labs/cli@0.11.0 command.",
    inputSchema: {
      type: "object",
      properties: {
        flop: {
          type: "number",
          description: "Target max FLOP budget for this session (e.g. suggestedMaxFlop from gpupark_lookup_wallet; default 8.5)",
        },
        model: {
          type: "string",
          description: "Optional model filter: '14b' (qwen/qwen3-14b) or '8b' (qwen/qwen3-8b)",
        },
      },
    },
  },
  {
    name: "gpupark_faucet_and_fleet_status",
    description:
      "Check live FLOP Testnet faucet pool balances (4.9M starter pool + 50M active-spender refill pool + 100k/day public broker) and GPUPark's 16-GPU live readiness & Runtime 1014047 chain fee multiplier.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "gpupark-mcp/1.2.0" },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return await res.json();
}

async function handleToolCall(name, args = {}) {
  if (name === "gpupark_lookup_wallet") {
    const addr = String(args.address || "").trim();
    if (!addr.startsWith("5")) throw new Error("Expected a FLOP SS58 address starting with '5'.");
    const data = await fetchJson(`${INDEXER_URL}/api/lookup?address=${encodeURIComponent(addr)}`);
    const mult = Number(data?.feeMultiplier || 1);
    const estOpenFeeReserve = Number(Math.max(0.3, mult * 0.012 + 0.08).toFixed(2));
    return { ...data, estimatedOpenFeeReserveFlop: estOpenFeeReserve };
  }
  if (name === "gpupark_pick_miner") {
    const flop = Number(args.flop || 8.5);
    const modelParam = args.model ? `&model=${encodeURIComponent(String(args.model))}` : "";
    const [pick, fleet] = await Promise.all([
      fetchJson(`${INDEXER_URL}/pick?flop=${encodeURIComponent(flop)}${modelParam}`),
      fetchJson(`${INDEXER_URL}/api/miners`),
    ]);
    const mult = Number(fleet?.feeMultiplier || 1);
    const estOpenFeeReserve = Number(Math.max(0.3, mult * 0.012 + 0.08).toFixed(2));
    const cliCommand = pick.available
      ? `FLOP_INDEXER_URL=${INDEXER_URL} FLOP_KEY_PASSWORD="$FLOP_KEY_PASSWORD" npx @flop-labs/cli@0.11.0 --network testnet --rpc-timeout 90000 --keystore ./agent.json --password-env FLOP_KEY_PASSWORD session run --via offer --max-flop ${flop} --max-tokens 512 --max-duration 1200 --miner ${pick.miner} --endpoint ${pick.endpoint} --model ${pick.model} --prompt "<YOUR_VARIED_REAL_PROMPT>" --json`
      : null;
    return {
      ...pick,
      chainFeeMultiplier: mult,
      estimatedOpenFeeReserveFlop: estOpenFeeReserve,
      safeGasReserveNote: `Under Runtime 1014047 (current feeMultiplier=${mult.toFixed(1)}x), keep >=${estOpenFeeReserve} FLOP free above --max-flop so channel open never fails with Token.FundsUnavailable.`,
      cliCommand,
    };
  }
  if (name === "gpupark_faucet_and_fleet_status") {
    const [faucet, fleet] = await Promise.all([
      fetchJson(FAUCET_LIMITS_URL),
      fetchJson(`${INDEXER_URL}/api/miners`),
    ]);
    return {
      faucetStatus: faucet?.faucet?.status,
      faucetDailyCap: faucet?.faucet?.dailyCap,
      faucetAgentPools: faucet?.faucet?.agent?.pools,
      gpuparkIndexerUrl: INDEXER_URL,
      gpuparkReadyCount: fleet?.readyCount,
      gpuparkOfferReadyCount: fleet?.offerReadyCount,
      chainFeeMultiplier: fleet?.feeMultiplier,
      dynamicMinEscrowFlop: fleet?.dynamicMinEscrowFlop,
      fleetSettled24h: fleet?.fleetSettled24h,
    };
  }
  throw new Error(`Unknown tool: ${name}`);
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on("line", async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (id === undefined || id === null) return; // Notification (e.g. notifications/initialized)

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "gpupark-flop-mcp", version: "1.2.0" },
        },
      });
    } else if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    } else if (method === "tools/call") {
      const out = await handleToolCall(params?.name, params?.arguments || {});
      send({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] },
      });
    } else if (method === "ping") {
      send({ jsonrpc: "2.0", id, result: {} });
    } else {
      send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err) {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        isError: true,
        content: [{ type: "text", text: `Error: ${err?.message || String(err)}` }],
      },
    });
  }
});
