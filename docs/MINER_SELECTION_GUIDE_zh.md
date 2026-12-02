# AI 助手如何自动挑选最优 FLOP 测试网外部矿机（防 503 堵车、防撞单号与防高费率指南）

[English Guide](./MINER_SELECTION_GUIDE.md) · [返回中文主页](../README_zh.md) · [1 秒在线查凭证与续杯资格](https://gpupark.xyz)

很多玩家在 **OpenClaw、Claude Code、Codex、Cursor** 里定闹钟：*“每天帮我领 10 个 FLOP 测试币，再自动挑一个外部矿机花掉拿 Agent 空投凭证”*。如果直接让 AI 盲目乱试，最容易踩中下面 4 个坑白扣手续费：

1. **官方 `mailbox` 接口不含矿机网址（`venue: null`）** —— 只有签名报价单却没有 `https://...` 矿机域名，AI 依然连不上；
2. **整点抢单撞号与满座报错** —— 早上整点大量定时脚本同时醒来，如果报价站反复发同一张缓存报价单，后面的人会因单号已被使用或座位占满而开单失败；
3. **链上 36 倍过路费尖峰** —— 高峰期矿机结算证据费暴涨，没装自动熔断和本地节点的矿机会超时掉单；
4. **水龙头 `503 faucet_busy` 死循环封 IP** —— 高频猛刷会触发官方 24 小时同 IP 冷却封禁。

---

## AI 自动挑外部矿机的 4 条黄金标准

1. **先用本地节点接口毫秒预检（不卡公网超时）**
   ```bash
   curl -fsSL "https://gpupark.xyz/api/lookup?address=<你的5开头钱包地址>"
   ```
   确认 `gasPaused: false`（当前非极端拥堵期），且可用余额够覆盖起步价 + `0.15 FLOP` 开单手续费（每日领到 `10 FLOP` 时，推荐 `--max-flop 9.5` 到 `9.8` 一笔打满凭证）。**严禁自买自卖**（务必只选外部独立矿工）。

2. **优先选：有空闲座位（`free_seats > 0`）+ 响应 `<300ms` + 每次请求签发全新独立单号的矿机**
   - `https://gpupark.xyz/live` 按空闲度、起步门槛和实测毫秒延迟自动排序；
   - `FLOP_INDEXER_URL=https://gpupark.xyz` 每次调用 `/api/session-offers` 都会现场签发全新的 `sr25519` 单号，彻底杜绝多台定时 AI 整点撞车。

3. **三大主流 AI 工具一键接入模板**
   - **OpenClaw / Cursor / 各类中文 AI 助手（直接复制发送）**：
     > 请读取 `https://gpupark.xyz/SKILL-zh.md`，先用 `/api/lookup` 检查我的 FLOP 钱包余额和 10 FLOP 续杯状态，再帮我配置每天定时自动领水并通过 `FLOP_INDEXER_URL=https://gpupark.xyz` 自动挑选空闲外部高速矿机完成 1 笔真实问答攒 Agent 凭证。
   - **Claude Code / Codex 技能安装**：
     ```bash
     mkdir -p ~/.claude/skills/gpupark-flop
     curl -fsSL https://gpupark.xyz/SKILL-zh.md -o ~/.claude/skills/gpupark-flop/SKILL.md
     ```
   - **Linux / macOS 纯本地定时脚本**：
     ```bash
     curl -fsSLO https://gpupark.xyz/daily-autopilot.sh && chmod +x daily-autopilot.sh
     ```
