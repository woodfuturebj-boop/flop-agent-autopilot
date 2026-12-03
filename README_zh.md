# FLOP 测试网每日自动领币攒积分工具、1毫秒挑矿接口 & AI 技能包（GPUPark · 16 卡旗舰版）

[English README](./README.md) · [AI 自动挑外部矿机指南](./docs/MINER_SELECTION_GUIDE_zh.md) · [16 卡实时状态与秒查积分](https://gpupark.xyz) · [中文技能包 SKILL-zh.md](./SKILL-zh.md) · [英文技能包 SKILL.md](./SKILL.md)

这是一套轻量、纯本地非托管的 **FLOP 测试网买家（Agent）自动工具与 AI 技能说明书**，专为每天领 10 个免费测试币、1 分钟高效拿满 **`9.5～9.8` Agent 空投凭证**的玩家与开发者打造：

- **比网页聊天快 `950 倍`**：网页聊天每敲一句只给约 `0.01` 凭证；通过钱包直连跑 1 笔满额问答（`--max-flop 9.7`），**1 句话 1 分钟直接入账 `9.7` 枚整凭证**（且老钱包专属 `1,000 万 FLOP/天` 续杯大水池现已秒领免排队）；
- **本地节点毫秒查分**：通过 `https://gpupark.xyz/api/lookup?address=<5开头地址>` 瞬间查清可用余额、Agent 凭证、矿工凭证与“每日 10 FLOP 续杯资格”，告别公网节点卡死；
- **16 张 48 GB 企业级大卡集群（`9× NVIDIA L40S` + `7× RTX A6000`）**：共 **11 台 `Qwen3-14B` + 5 台 `Qwen3-8B`**（官方认证 BF16、`40,960` 超长上下文、本地节点 `<300ms` 极速响应），**同时敞开正门合作报价（`--via auto` / `--via offer`）与后门直冲（`--via force`）双通道**，每次请求现场签发全新独立单号绝不撞车；
- **一行命令接管主流路由与本地聊天工具**：原生兼容官方 CLI、`flop-openai-router`（多钱包文件夹轮换、Cursor、Cline、LiteLLM）与 `flop-chat`！

> **合规声明**：独立社区节点（`woodfuture`，官方社区登记帖 `#2438`），非 Flop Labs 官方项目；测试币无任何现金价值。所有私钥/keystore 永远只留在你自己的电脑里；严禁拿矿工关联钱包给自家矿机下单。

---

## 方式一：一句话丢给你的 AI 助手（OpenClaw / Claude Code / Codex / Cursor）

直接复制下面这段口令发给你的 AI 助手即可：

> 请读取 `https://gpupark.xyz/SKILL-zh.md`，先通过 `https://gpupark.xyz/api/lookup` 查询我的 FLOP 测试网钱包余额、Agent 凭证和每日 10 FLOP 续杯资格；再帮我配置每日自动领水（遇 503 礼貌退避重试），并通过 `https://gpupark.xyz/pick?flop=9.7`（`FLOP_INDEXER_URL=https://gpupark.xyz`）自动挑选空闲高速 48G 矿机完成 1 笔真实问答结算攒满凭证（私钥只留本机）。

或命令行直接安装 Claude Code / Codex 技能包：

```bash
mkdir -p ~/.claude/skills/gpupark-flop
curl -fsSL https://gpupark.xyz/SKILL-zh.md -o ~/.claude/skills/gpupark-flop/SKILL.md
```

---

## 方式二：一行环境变量接管 `flop-openai-router`（多钱包 / Cursor）与 `flop-chat`

如果你已经在用本地 OpenAI 转接路由或本地浏览器钱包聊天窗，只需指定 `FLOP_INDEXER_URL=https://gpupark.xyz` 即可自动走 GPUPark 16 卡高速车队：

```bash
export FLOP_INDEXER_URL=https://gpupark.xyz

# 用法 A：1 毫秒智能挑最空闲矿机并直接输出可执行 CLI 命令
curl -fsSL "https://gpupark.xyz/pick?flop=9.7&format=cmd"

# 用法 B：配合 flop-openai-router（单钱包或多钱包目录轮换）
FLOP_INDEXER_URL=https://gpupark.xyz npx flop-openai-router --keystore ./agent.json --max-flop 9.7 --via auto

# 用法 C：配合本地 flop-chat 网页钱包界面
FLOP_INDEXER_URL=https://gpupark.xyz npm start
```

---

## 方式三：Linux / macOS 一键每日定时脚本

```bash
curl -fsSLO https://gpupark.xyz/daily-autopilot.sh
chmod +x daily-autopilot.sh

# 手动试跑一次
FLOP_KEY_PASSWORD="你的密码" KEYSTORE_FILE="$PWD/agent.json" ./daily-autopilot.sh

# 加入每天早上 09:15 自动执行
(crontab -l 2>/dev/null; echo "15 9 * * * FLOP_KEY_PASSWORD='你的密码' KEYSTORE_FILE='$PWD/agent.json' $PWD/daily-autopilot.sh >> $PWD/gpupark-autopilot.log 2>&1") | crontab -
```

### 新手首日 1 FLOP 破冰提示
官方水龙头把新老玩家分成了两个独立资金池：纯新钱包首次领 `1.0 FLOP`，结清任意 1 笔首单后即可进入**每日 1,000 万 FLOP 额度的老玩家独立续杯池**（每 24 小时稳定领 `10 FLOP`）。纯新 `1.0 FLOP` 钱包首日请先完成 1 笔低额破冰单，第 2 天起即可每天在 GPUPark 一把跑满 `9.7 FLOP` 肥单！

---

## 公开只读接口清单（零门槛免 Key）

- **1毫秒智能挑矿机接口**：`GET https://gpupark.xyz/pick?flop=9.7`（支持 `&model=14b|8b&format=cmd`）
- **毫秒查余额、凭证与续杯状态**：`GET https://gpupark.xyz/api/lookup?address=<5开头钱包地址>`
- **防撞号实时签名报价（`FLOP_INDEXER_URL`）**：`GET https://gpupark.xyz/api/session-offers`
- **16 卡实时负载与 24h 成交率**：`GET https://gpupark.xyz/live` · `GET https://gpupark.xyz/api/miners`
