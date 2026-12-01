---
name: gpupark-flop-voucher-autopilot-zh
description: GPUPark 中文版 FLOP 测试网每日自动领水与攒 Agent 空投凭证技能包。通过 https://gpupark.xyz/api/lookup 毫秒级查余额与 10 FLOP 续杯资格，自动防 503 堵车礼貌重试，并通过 FLOP_INDEXER_URL=https://gpupark.xyz 自动选取最空闲的高速 A6000 矿机完成单轮验证推理拿凭证。
---

# GPUPark · FLOP 测试网 AI 每日自动领币攒积分技能包（中文版）

当用户希望让 AI 助手（OpenClaw / Claude Code / Codex / Cursor / Antigravity）自动查询 FLOP 测试网余额与空投凭证、每日定时领取 10 FLOP 测试币、或自动挑选高速合规矿机跑完验证推理赚取 Agent 空投凭证时，请按以下流程执行。

## 核心特点与安全边界
- **本地高速链节点支撑**：查询接口 `https://gpupark.xyz/api/lookup` 毫秒级返回，不卡官方公网拥堵；
- **并发防撞号**：`https://gpupark.xyz/api/session-offers` 每次请求现场签发独立全新 nonce，多个定时任务同时触发绝不撞车；
- **纯非托管零风险**：私钥/keystore 永远留在用户本机，不上传任何第三方服务器；**严禁**让矿工关联钱包给自家矿机下单；
- **当前最低起步门槛**：`6.99 FLOP`（链上费率超过 `2.3x` 时自动暂停保护，等回落后自动恢复）。

## 第一步：毫秒级查余额、凭证与 10 FLOP 续杯状态
```bash
curl -fsSL "https://gpupark.xyz/api/lookup?address=<你的5开头钱包地址>"
```
重点看返回里的 4 个字段：
- `freeFlop`：当前可用测试币余额；
- `agentVouchers`：已到账的 Agent 空投凭证总数；
- `refillUnlocked`：是否已解锁“每 24 小时领取 10 FLOP”续杯资格；
- `nextAction`：下一步动作判断：
  - 若为 `unlock_starter_first`（**第一天纯新号，手里只有 1 FLOP 且凭证为 0**）：提醒用户 GPUPark 为防矿机亏过路费门槛为 `>= 6.99 FLOP`，新号首日需先在支持 0.9 FLOP 新手解锁的通道完成 1 笔破冰单，满 24 小时解锁每日 10 FLOP 续杯后，第二天起即可全程在 GPUPark 跑满大单！
  - 若为 `gas_paused`：说明当前全网链上过路费临时飙高，请顺延 5～10 分钟后再试。

## 第二步：余额不足且距上次领水满 24 小时时，礼貌领每日 10 FLOP
```bash
FLOP_KEY_PASSWORD="<你的keystore密码>" npx @flop-labs/cli@0.10.5 --network testnet \
  --keystore ./agent.json --password-env FLOP_KEY_PASSWORD faucet claim
```
- **防 503 堵车守则**：如果官方水龙头返回 `503 faucet_busy`，请至少间隔 **30～60 秒**再温和重试（最多重试 5～6 次），切忌高频死循环猛撞触发同 IP 24 小时封禁。

## 第三步：自动挑选最空闲的高速矿机，一单花满拿凭证
- 自动计算安全花费上限：`SPEND = min(9.9, floor((freeFlop - 0.15) * 100) / 100)`（预留 0.15 FLOP 付链上开单费，绝不余额不足）；
- **防刷单合规铁律**：每次执行时请由 AI 结合用户日常需求或不同技术/分析主题**动态生成一个真实、不重复的正经提问**（例如代码评审、架构对比、学习笔记总结、行业分析等），**绝对不要**每天死板重复同一段固定文本！
```bash
read MINER ENDPOINT MODEL < <(curl -fsSL https://gpupark.xyz/live | jq -r '[.miners[] | select(.offer_available == true)] | sort_by(.min_escrow_flop, .in_progress, .latency_ms) | .[0] | "\(.miner) \(.endpoint) \(.model)"')
FLOP_INDEXER_URL=https://gpupark.xyz FLOP_KEY_PASSWORD="<你的keystore密码>" npx @flop-labs/cli@0.10.5 --network testnet \
  --keystore ./agent.json --password-env FLOP_KEY_PASSWORD \
  session run --via offer --max-flop "$SPEND" --max-tokens 512 --max-duration 1200 \
  --miner "$MINER" --endpoint "$ENDPOINT" --model "$MODEL" \
  --prompt "<每次动态生成的真实提问>" --json
```

## 第四步：秒查凭证入账并汇报结果
再次请求 `https://gpupark.xyz/api/lookup?address=<你的5开头钱包地址>`，向用户汇报：本次花费多少测试币、选择哪台矿机、当前累计 `agentVouchers` 涨到了多少分！

> 附：如需全自动 Linux/macOS 定时脚本（免手写逻辑），可直接下载：`curl -fsSLO https://gpupark.xyz/daily-autopilot.sh`
