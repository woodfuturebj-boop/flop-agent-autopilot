# FLOP 测试网每日自动领币攒积分工具 & AI 技能包（GPUPark）

[English README](./README.md) · [AI 自动挑外部矿机指南](./docs/MINER_SELECTION_GUIDE_zh.md) · [在线查分与车队状态](https://gpupark.xyz) · [中文技能包 SKILL-zh.md](./SKILL-zh.md) · [英文技能包 SKILL.md](./SKILL.md)

这是一套轻量、纯本地非托管的 **FLOP 测试网买家（Agent）自动工具与 AI 技能说明书**，适合想省心参与 FLOP 测试网、每天领 10 个免费测试币完成验证推理攒 **Agent 空投凭证**的玩家与开发者：

- **本地节点毫秒查分**：通过 `https://gpupark.xyz/api/lookup` 瞬间查询余额、Agent 凭证、矿工凭证以及是否已解锁“每 24 小时领 10 FLOP 续杯”，不卡公网节点超时；
- **防 503 堵车礼貌领水**：遇到官方水龙头 `503 faucet_busy` 时自动温和退避重试，避免高频猛撞触发同 IP 24 小时封禁；
- **并发防撞号高速接单**：对接 8 张 48 GB RTX A6000 矿机（3 台 `Qwen3-14B` + 5 台 `Qwen3-8B`），每次请求现场签发独立新单号，多台定时 AI 同时触发绝不撞车；
- **安全与合规边界**：私钥/keystore 永远留在你自己电脑上；严禁将矿工关联钱包用于给自家矿机下单。

---

## 方式一：一句话交给你的 AI 助手（OpenClaw / Claude Code / Codex / Cursor）

直接把下面这句话发给你的 AI 助手即可：

> 请帮我读取 `https://gpupark.xyz/SKILL-zh.md`，先用 `/api/lookup` 检查我的 FLOP 测试网余额和 10 FLOP 续杯资格，再帮我配置每天定时自动领免费 10 FLOP 测试币并通过 GPUPark 高速矿机完成 1 笔真实问答推理拿 Agent 空投凭证（私钥只留本机，遇 503 堵车礼貌重试）。

或命令行直接安装技能文件：

```bash
mkdir -p ~/.claude/skills/gpupark-flop
curl -fsSL https://gpupark.xyz/SKILL-zh.md -o ~/.claude/skills/gpupark-flop/SKILL.md
```

---

## 方式二：Linux / macOS 一键每日定时脚本

```bash
curl -fsSLO https://gpupark.xyz/daily-autopilot.sh
chmod +x daily-autopilot.sh

# 先手动试跑一次（把密码和钱包路径换成你自己的）
FLOP_KEY_PASSWORD="你的密码" KEYSTORE_FILE="$PWD/agent.json" ./daily-autopilot.sh

# 加入每天早上 09:15 自动执行
(crontab -l 2>/dev/null; echo "15 9 * * * FLOP_KEY_PASSWORD='你的密码' KEYSTORE_FILE='$PWD/agent.json' $PWD/daily-autopilot.sh >> $PWD/gpupark-autopilot.log 2>&1") | crontab -
```

### 新手首日提示（1 FLOP → 10 FLOP/天）
官方水龙头给纯新钱包第一天只发 `1.0 FLOP`，必须先结清 1 笔低门槛首单（约 `0.9 FLOP`）才会解锁“每 24 小时领 `10 FLOP`”续杯资格。GPUPark 为保护矿机不亏链上过路费，常规门槛随链上费率动态调整（正常为 `3.49 FLOP` 起，费率飙升时自动熔断暂停）；纯新号请先完成第一天 0.9 币破冰单，第二天起即可全程丝滑跑满 10 币大单。

---

## 公开只读接口清单（无需 API Key）

- 毫秒查余额与续杯资格：`GET https://gpupark.xyz/api/lookup?address=<5开头钱包地址>`
- 防撞号实时报价接口（`FLOP_INDEXER_URL=https://gpupark.xyz`）：`GET https://gpupark.xyz/api/session-offers`
- 最空闲矿机排序：`GET https://gpupark.xyz/live`
- 24 小时成交率与状态：`GET https://gpupark.xyz/api/miners`

> 声明：独立社区节点（`woodfuture`），非 Flop Labs 官方项目；测试币无任何现金价值。
