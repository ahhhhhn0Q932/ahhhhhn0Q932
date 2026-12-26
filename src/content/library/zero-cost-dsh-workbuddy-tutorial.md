---
title: 零成本用上 DeepSeek Harness：WorkBuddy 插件 + GitHub Actions 自动签到 + dsh-go 手机部署全攻略
description: 我的真实搭建复盘：不花一分钱订阅费，靠 WorkBuddy 免费积分插件供模型额度、GitHub Actions 云端每天自动签到保号，再用 dsh-go 在安卓手机上跑起完整的 DeepSeek Harness（含个人网站开发部署）。
date: 2026-12-27
tags:
  - DSH
  - WorkBuddy
  - GitHub Actions
  - 教程
  - 自动化
---

这是一篇我自己真实跑通的复盘教程。整套方案的核心目标只有一个：**不花钱买 API 订阅、也不非得守着电脑，就能在手机上随时用上 DeepSeek Harness（简称 DSH）的智能体能力**。

它的整体架构可以拆成三块拼图：

```text
┌─────────────────────────────────────────────────────────────┐
│  拼图一：WorkBuddy 插件接入 DSH                              │
│  用 WorkBuddy 账号的免费积分（非付费 API 额度）给模型对话供电 │
└───────────────────────────┬─────────────────────────────────┘
                            │ 需要每天领积分、保持登录态
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  拼图二：GitHub Actions 云端每日自动签到                     │
│  免费云端定时任务每天自动领签到积分，token 轮换自动写回仓库  │
└───────────────────────────┬─────────────────────────────────┘
                            │ 模型额度有了，在哪跑 DSH？
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  拼图三：安卓手机上的 DSH（dsh-go 手机版）                   │
│  手机里跑 Ubuntu 环境 + 原生 App 界面，随时写代码、管仓库    │
└─────────────────────────────────────────────────────────────┘
```

> [!note] 先说明「白嫖」的真实含义
> 这里的「不花钱」指的是**不需要额外付费购买大模型 API Key 或 Coding 订阅**。WorkBuddy 本身提供每日签到领取免费积分（credit）的机制，我们用签到积分抵扣模型调用消耗。账号本身的权益规则以官方条款为准，若官方调整积分规则，成本也会随之变化。

---

## 一、拼图一：WorkBuddy 插件给 DSH 提供模型额度

### 1.1 原理是什么？

DSH（DeepSeek Harness）是一个开放的智能体框架，支持多种模型接入方式。WorkBuddy 本身是一个 AI 编程助手客户端，它的 CN 区（`www.codebuddy.cn`）账号每天都有签到积分可以领，积分可以用来调用模型。

WorkBuddy 接入插件（DSH 中的 WorkBuddy 连接/账户插件）做的事情就是：
1. 把你在 WorkBuddy 里登录过的账号凭据（token）读取出来，存进本机的凭据保险库（`workbuddy-vault`）；
2. 在 DSH 里把 WorkBuddy 账号的可用模型（包括 DeepSeek 系列等模型）注册成可选择的模型源；
3. 对话时由插件自动带上对应账号的认证信息和计费请求头去请求上游，模型回答消耗的就是账号里的签到积分，而不是自掏腰包付 API 费用。

### 1.2 具体怎么用？

1. **在 DSH 插件管理里安装并启用 WorkBuddy 接入插件**（或在 DSH 的模型/集成设置里添加 WorkBuddy 账号源）。
2. **登录并添加你的 WorkBuddy CN 账号**：登录完成后，凭据会保存在本机用户目录下的 `~/.dsh/workbuddy-vault/cn/` 文件夹中，每个账号一个 `.json` 文件。
   - 如果你像我一样有多个账号，插件可以把多个账号都放进 vault 里轮换使用，单号积分用尽了也能切换。
3. **在模型选择里选用 WorkBuddy 渠道提供的模型**：之后在 DSH 对话、子代理或写代码任务里直接选用即可。
4. **积分从哪来？天天签到！** 这就是下一块拼图要自动化的部分。

> [!warning] 注意区服
> 每日签到只针对 **CN 区账号**（域名 `www.codebuddy.cn`）。国际版（global 区）没有这套每日签到机制，别把国际版 token 传进去跑签到脚本。

---

## 二、拼图二：GitHub Actions 每天自动签到领积分

### 2.1 为什么要用 GitHub Actions 签到？

手动签到有两个痛点：
- **会忘**：住校或忙碌时忘记登录客户端点签到，积分就断签了（连续签到奖励 streak 也会清零）。
- **电脑不一定开机**：签到是个每天一次的轻量网络请求，为了它专门打开电脑很浪费。

GitHub 给每个公开/私有仓库都免费提供 **GitHub Actions** 云端运行时长（Ubuntu 虚拟机）。我们只要写一个 Node.js 小脚本，配一个定时器 `cron`，它就能**每天雷打不动地在云端替我们打卡**。

我建的仓库叫 `AutoSignWorkBuddy`（地址：`https://github.com/ahhhhhn0Q932/AutoSignWorkBuddy`），结构非常简洁：

| 文件 | 作用 |
| --- | --- |
| `export-local.mjs` | 在本机运行，读取 vault 里的账号 token + 设备盐生成加密设备指纹，导出成 Secret 文本 |
| `一键导出凭据.cmd` | Windows 桌面双击运行上面的导出脚本，不用记命令行 |
| `checkin.mjs` | 在云端执行签到：检查 token 有效期、必要时自动刷新 token、发送签到请求并打印结果 |
| `.github/workflows/daily-checkin.yml` | GitHub Actions 定时工作流定义（每天几点跑、怎么跑、token 更新了怎么写回） |
| `.gitignore` | **最关键的安全文件**：排除 `secret-value.json` 和 `merged-accounts.json`，防止 token 泄露到 GitHub 仓库代码里 |

### 2.2 第一步：本机导出凭据

脚本核心逻辑是这样的：读取 `~/.dsh/workbuddy-vault/cn/*.json` 里的 `accessToken`、`refreshToken`、`uid`，再结合设备盐文件（`.workbuddy-device.json`）计算设备 ID 哈希（模拟客户端设备标识，接口校验时需要）：

```bash
# 在仓库目录运行（Windows 直接双击「一键导出凭据.cmd」）
node export-local.mjs
```

运行后本地会生成一个 `secret-value.json` 文件，里面是所有账号的凭据 JSON 数组。**脚本不会把 token 打印到屏幕上**（防止终端历史泄露），你直接打开文件复制全部内容即可。

> [!danger] 安全红线（必看！）
> `secret-value.json` 和 `merged-accounts.json` 里是**明文 token**，拿到它就能以你的身份调用接口！
> 1. **绝对不要 `git add` 提交它**，确认 `.gitignore` 里已经把它们排除。
> 2. **不要上传到 Actions artifact 或截图发给别人**。
> 3. 建议把仓库设为 **Private（私有仓库）** 更稳妥（脚本仓库本身私有不影响 Actions 免费使用）。

### 2.3 第二步：配置 GitHub Secrets 与推送仓库

1. 把 `AutoSignWorkBuddy` 推到你自己的 GitHub 账号下（例如用 GitHub CLI 或网页新建一个私有仓库再 `git push`）。
2. 进入仓库网页 → **Settings → Secrets and variables → Actions → New repository secret**，添加两个密钥：
   - **`WB_ACCOUNTS`**：粘贴刚才 `secret-value.json` 的全部内容。
   - **`GH_TOKEN`**：一个具有该仓库 Secrets 写权限的 Personal Access Token（fine-grained PAT，只勾选该仓库的 `Secrets: Read and write` 权限即可）。
     - *为什么要它？* token 快到期时，云端签到脚本会自动用 refreshToken 换取新 token。有了 `GH_TOKEN`，脚本可以用 `gh secret set WB_ACCOUNTS` 把新 token 自动写回仓库密钥，不用你手动复制！

### 2.4 第三步：定时工作流（每天北京时间早上 6 点打卡）

这是仓库里 `.github/workflows/daily-checkin.yml` 的真实配置：

```yaml
name: WorkBuddy 每日签到

on:
  schedule:
    # GitHub Actions 的 cron 一律按 UTC 时间执行
    # 北京时间 06:00 = UTC 22:00（特意避开上游零点日切，防止刚好卡在刷新窗口）
    - cron: '0 22 * * *'
  workflow_dispatch: # 保留手动触发按钮，随时可以点一下立即签到

permissions:
  contents: read

concurrency:
  group: workbuddy-daily-checkin
  cancel-in-progress: false

jobs:
  checkin:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - name: 每日签到
        env:
          WB_ACCOUNTS: ${{ secrets.WB_ACCOUNTS }}
        run: node checkin.mjs
      - name: 若 token 轮换则写回 Secret
        if: always()
        env:
          GH_TOKEN: ${{ secrets.GH_TOKEN }}
        run: |
          if [ "$(cat rotated.flag)" != "1" ]; then echo "no token rotation"; exit 0; fi
          gh secret set WB_ACCOUNTS --body "$(cat merged-accounts.json)"
```

**为什么选 UTC 22:00（北京时间次日 06:00）而不是北京时间零点？**
因为上游是按自然日结算签到次数的，零点刚过那会儿可能有日切延迟或高并发，早上 6 点跑既在新的一天额度里、又避开了结算高峰期。

### 2.5 第四步：每周花几秒钟保活一次（懒人维护法）

token 寿命大概是 **accessToken 约 28 天、refreshToken 约 30 天**。虽然脚本会自动刷新写回，但每隔一两周在本地用 WorkBuddy 客户端跑一次、刷新一下设备盐最保险：

1. 我在 DSH 里设了一个**每周日 10:00 的定时提醒**（Schedule 功能），到点提醒我更新凭据。
2. 周日开机顺手打开一下 WorkBuddy 让它自动续期 token，然后双击桌面的「更新WorkBuddy签到凭据」快捷方式（指向 `一键导出凭据.cmd`）生成新的 `secret-value.json`。
3. 去 GitHub 仓库的 Secrets 页面点 `WB_ACCOUNTS` 的 Update，粘贴保存。全程不到 30 秒。

> [!tip] 怎么判断签到成没成功？
> 打开仓库的 **Actions** 标签页，点进当天运行的记录，日志里每个账号会输出一行 `OK credit=... streak=...`。如果显示 `FAIL 401`，说明那个账号 token 失效了，回电脑 WorkBuddy 客户端重新登录一下该账号再导出即可。
>
> 另一个注意点：GitHub Actions 使用的是海外/公共云 IP，极少数情况下平台风控可能会对异地频繁请求提示异常。脚本只做最轻的签到，不做领福利、点亮、兑换等复杂写操作，风险最低；如果哪天收到异常提醒，停用 workflow 即可。

---

## 三、拼图三：dsh-go 手机部署，口袋里的 DSH

模型额度解决了、每天自动领积分也解决了，还差最后一个问题：**我不想背着电脑跑，能不能直接在手机上用 DSH？**

可以，这就是我在用的 **dsh-go**（DSH 手机版，Android 原生 App）方案。

### 3.1 手机版是怎么跑起来的？

dsh-go 不是简简单单套个网页壳，它在安卓手机里内置了一整套 Linux 环境：
- **运行环境**：手机里跑了一个 **Ubuntu（proot 免 Root 容器）**，里面有完整的 `node`、`npm/pnpm`、`python3`、`git`、`bash` 等工具。
- **原生交互界面**：App 本身是原生界面，不是卡顿的网页端。对话、工具调用卡片、文件预览、原生问答框、定时任务提醒都在手机屏幕上直接渲染，体验很丝滑。
- **环境位置**：DSH 的配置、会话、插件和技能都放在手机数据目录下的 `.dsh`（`$DSH_HOME`）里；Ubuntu 工作区和挂载的手机存储可以互通，比如手机内部存储 `/sdcard`（对应 `/storage/emulated/0`）在 Ubuntu 里也能直接读写。

### 3.2 手机上搭建与使用的步骤

1. **安装 dsh-go 手机 App**：在手机上安装 DSH App 并初始化它的内置 Ubuntu 运行环境（App 首次引导会带你完成，不用 Root）。
2. **配置模型源**：在 App 里打开模型/集成设置，接上前面配好的 **WorkBuddy 插件账号源**（也可以直接把电脑端导出的账号凭据导入手机 vault，或用扫码/账号登录方式添加）。这样手机上发的每一条消息，走的都是云端签到攒出来的免费积分。
3. **配置 Git 与 SSH 密钥**：在手机的 Ubuntu 环境里生成 SSH 密钥（`ssh-keygen -t ed25519`），把公钥添加到 GitHub 账号。这样手机上的 DSH Agent 就能直接帮你 `git clone`、改代码、`commit` 和 `push`。
4. **统一工程目录**：我在手机里建了一个统一的工程根目录 `/sdcard/github/`，所有 GitHub 仓库（包括这个个人网站 `ahhhhhn0Q932`、签到仓库 `AutoSignWorkBuddy` 等）都放在这里，方便 Agent 读写。

### 3.3 手机 + DSH + GitHub Actions 能玩出什么花样？

这套组合最爽的地方在于**打通了手机端从「想点子」到「上线产品」的全闭环**：

- **个人网站托管在 GitHub Pages**：我的个人主页源码放在 GitHub 仓库里，部署交给 GitHub Actions（每次 push 自动构建发布，完全免费）。
- **在手机上指挥 Agent 改网站**：我躺在沙发上用手机跟 DSH 说「把精选图片拆成独立页面」「给音乐播放器加个随机播放和缓存进度条」，手机上的 DSH 直接在 Ubuntu 环境里改代码、在 `/tmp` 里跑构建测试、推送上 GitHub，几分钟后线上网站自动更新。
- **临时任务交给云端跑**：像签到、抓取资料、跑构建这类吃电脑性能或需要挂着的事，要么交给 GitHub Actions 定时跑，要么交给 DSH 后台任务跑，手机只负责下指令和看结果。

---

## 四、整套方案速查与踩坑总结

> [!success] 一页纸搭建清单
> 1. **装 DSH 插件**：在 DSH 里装好 WorkBuddy 接入插件并登录 CN 区账号（凭据落在 `~/.dsh/workbuddy-vault/cn/`）。
> 2. **建签到仓库**：Clone 或复刻 `AutoSignWorkBuddy`，本机跑 `export-local.mjs` 导出凭据。
> 3. **配云端 Secrets**：仓库 Settings → Secrets 里填 `WB_ACCOUNTS`（凭据 JSON）和 `GH_TOKEN`（用于自动回写刷新后的 token）。
> 4. **测一次签到**：去仓库 Actions 页面点「Run workflow」手动跑一次，看到 `OK credit=...` 就搞定了。
> 5. **手机装 dsh-go**：在手机上初始化 Ubuntu 环境、导入/登录 WorkBuddy 账号源、配好 SSH 公钥，就能随时随地指挥 Agent 干活了。
> 6. **每周日花 30 秒更新一次凭据**：防止 refresh token 过期导致签到失效。

### 常见踩坑点

| 问题 | 原因 | 怎么解决 |
| --- | --- | --- |
| Actions 日志报 `FAIL 401` | 某个账号的 access/refresh token 过期或被踢下线 | 本机 WorkBuddy 重新登录该账号 → 重新运行导出脚本 → 更新 `WB_ACCOUNTS` Secret |
| Actions 手动跑正常，定时没跑 | GitHub 对长期无 commit 仓库的定时任务可能会暂停，或新建 workflow 首次 schedule 需等一个周期 | 定期在仓库里随便 commit 一点小改动（例如更新 README），或用 `workflow_dispatch` 手动跑 |
| 国内连不上 GitHub 仓库网页或 raw 文件 | 网络波动，部分 CDN 域名不稳定 | 推送用 SSH（`git@github.com:...`）走 22 端口或 443 端口更稳；网站里的静态资源尽量自托管放 `public/`，不引用第三方外部 CDN |
| 手机上跑构建报软链接或原生模块错误 | Android 外部存储（FUSE 挂载的 `/sdcard`）不支持 Linux 软链接和部分原生二进制编译 | **把代码拷到 `/tmp`（Linux 原生 ext4/tmpfs 目录）里构建**，不要直接在 `/sdcard` 仓库目录里跑 `npm install` 和构建 |
| 担心 token 泄露 | 脚本目录里产生了明文 JSON | 检查 `.gitignore`；分享电脑屏幕或截图前先关掉含 token 的文件；怀疑泄露就去 WorkBuddy 退出重登使旧 token 失效 |

> [!tip] 最后的心得
> 这套方案的核心思路其实就是**「把分散的免费资源用自动化胶水粘起来」**：
> WorkBuddy 每天发的免费积分是「水源」，GitHub Actions 是每天准时去「接水」的管道，而手机上的 dsh-go 则是你随身携带、随时拧开水龙头干活的「水杯」。三者配合起来，不花一分订阅费，就把一个完整的 AI 编程工作台装进了口袋。
