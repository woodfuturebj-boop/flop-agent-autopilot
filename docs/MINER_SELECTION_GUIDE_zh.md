# AI 助手如何自动挑选最优 FLOP 测试网外部矿机（16 卡大集群版 · 防 503、防撞号与 950 倍提效指南）

[English Guide](./MINER_SELECTION_GUIDE.md) · [返回中文主页](../README_zh.md) · [16 卡实时状态与 1 秒查积分](https://gpupark.xyz)

很多玩家在 **OpenClaw、Claude Code、Codex、Cursor、Grok** 里定闹钟：*“每天帮我领 10 个 FLOP 测试币，再自动挑一个外部矿机花掉拿 Agent 空投凭证”*。想既不白扣手续费、又把每天 10 个币吃干抹净，务必避开这 4 个常见坑：

1. **网页聊天慢 950 倍** —— 在网页聊天室发一句短消息只结约 `0.01` 凭证；而用钱包直连独立矿机跑 1 笔满额会话（`--max-flop 9.7`），**1 分钟直接入账 `9.7` 枚整凭证**（且老钱包现已走独立的 `1,000 万 FLOP/天` 续杯水池，几乎免排队）；
2. **官方 `mailbox` 不含矿机网址（`venue: null`）** —— 只有签名报价单却没有 `https://...` 域名，AI 无法直连；
3. **整点并发撞单号与满座报错** —— 静态缓存报价单被多人同时提交会撞 `nonce` 失败；
4. **高峰期无油矿机欠费卡单** —— 链上费率升至 8～30 倍时，250 币小矿机极易因路费耗尽触发 `1010` 锁死导致买家超时锁钱。

---

## AI 自动挑外部矿机的 4 条黄金标准

1. **先调本地节点接口毫秒预检（不卡公网超时）**
   ```bash
   curl -fsSL "https://gpupark.xyz/api/lookup?address=<你的5开头钱包地址>"
   ```
   确认可用余额够覆盖当前实时门槛 `requiredMinEscrowFlop + 0.15`（每日领到 `10 FLOP` 时，推荐 `--max-flop 9.6` 到 `9.8` 一笔打满凭证）。**严禁自买自卖**（务必选择外部独立运营矿工）。

2. **直接用 1 毫秒智能挑店接口 `/pick`（覆盖 GPUPark 16 张 48G 全员 `TIER_A` 企业大卡：`15× NVIDIA L40S` + `1× RTX A6000`）**
   - 先用 `GET https://gpupark.xyz/api/lookup?address=<钱包地址>` 获取扣除 `Runtime 1014047` 实时开单手续费后的安全上限 `suggestedMaxFlop`（彻底杜绝 `Token.FundsUnavailable` 白烧 2～3 币），再调 `GET https://gpupark.xyz/pick?flop=${SPEND}` 自动筛出有空位、延迟最低的 `Qwen3-14B` / `Qwen3-8B` 满血矿机；
   - 同时敞开正门合作报价（`--via offer` / `--via auto`，每次请求现签独立新单号）与后门直冲（`--via force`），`maxTurns: 1024`，完美适配 `@flop-labs/cli@0.11.0`。

3. **四大主流工具一键接入模板**
   - **OpenClaw / Cursor / 各类中文 AI 助手（直接复制发送）**：
     > 请读取 `https://gpupark.xyz/SKILL-zh.md`，先用 `/api/lookup` 检查我的 FLOP 钱包余额和每日 10 FLOP 续杯状态，再帮我配置每天自动领水并通过 `https://gpupark.xyz/pick?flop=9.7`（`FLOP_INDEXER_URL=https://gpupark.xyz`）自动挑选空闲高速 48G 外部矿机完成 1 笔真实问答攒满 Agent 凭证。
   - **`flop-openai-router`（多钱包轮换 / Cursor / Cline）与本地 `flop-chat` 一行接管**：
     ```bash
     export FLOP_INDEXER_URL=https://gpupark.xyz
     ```
   - **Claude Code / Codex 技能安装**：
     ```bash
     mkdir -p ~/.claude/skills/gpupark-flop
     curl -fsSL https://gpupark.xyz/SKILL-zh.md -o ~/.claude/skills/gpupark-flop/SKILL.md
     ```
   - **Linux / macOS 纯本地定时脚本**：
     ```bash
     curl -fsSLO https://gpupark.xyz/daily-autopilot.sh && chmod +x daily-autopilot.sh
     ```
