---
title: Git 与 GitHub 从零入门完整教程（新手友好版）
description: 从「Git 是什么」零基础讲起，讲透安装配置、本地提交、推送 GitHub、分支合并、冲突处理、.gitignore，再到用 GitHub Pages 免费建个人网站与 GitHub Actions 自动部署。
date: 2027-01-01
tags:
  - Git
  - GitHub
  - 教程
  - 新手入门
---

这篇教程假设你**从来没有用过 Git**，目标是看完之后能独立完成四件事：

1. 在自己电脑上把文件交给 Git 管理，随时保存历史版本、随时后悔重来；
2. 把代码推送到 GitHub 上备份、分享；
3. 会用分支改东西而不怕改坏主线；
4. 用 **GitHub Pages + GitHub Actions 免费搭建并自动部署一个静态网站**（我自己的个人主页就是这么搭起来的）。

> [!tip] 给新手最重要的一句话
> Git 的核心思想就一句话：**「给文件夹拍快照」**。每 `commit` 一次就是拍一张快照存进历史相册，拍错了、改坏了都能翻回任意一张旧快照。先大胆敲命令，本地练习仓库弄坏了删掉重新建一个就行，天塌不下来。

---

## 一、先搞懂：Git 和 GitHub 到底是什么关系？

很多新手把这两个名字混在一起，其实它们完全是两回事：

| 名字 | 它是什么 | 打个比方 |
| --- | --- | --- |
| **Git** | 一个装在你电脑上的**版本控制软件**（命令行工具） | 你自己书桌上的「历史存档柜」 |
| **GitHub** | 一个**托管 Git 仓库的网站平台**（也提供团队协作、Actions 自动化、Pages 静态网站托管） | 云上的「公共保险柜 + 作品展示架」 |

- 只装 Git、不用 GitHub，也能在本地管理版本；
- 用了 GitHub，就可以把本地拍好的「快照」推上去（`push`）备份或分享给别人，也能把别人仓库拉下来（`clone` / `pull`）。

**为什么要学 Git？**
- 写代码/写文章改崩了，能一键回到十分钟前；
- 不用担心「终稿_v3_真的最终版(1).zip」这种文件名地狱；
- 手机上、电脑上用 Agent 帮你写代码，Agent 也是通过 `git commit` 保存成果、通过 `git push` 把网页自动发到网上的——不懂 Git 就看不懂它每一步在干什么。

> [!note] 顺便看懂你在用的网站是怎么上线的
> 本站的代码就放在 GitHub 仓库 `ahhhhhn0Q932/ahhhhhn0Q932` 里。每次我（或 AI 助手）修改代码后执行 `git push`，GitHub 云端会自动跑一个工作流把 Markdown 编译成网页并发布到个人主页——整个过程**不需要买服务器，也不花一分钱**。这就是本教程第九、十章要教你的内容。

---

## 二、安装 Git 与第一次配置（只做一次）

### 1. 安装

- **Windows**：去 [git-scm.com](https://git-scm.com/) 下载 Windows 安装包，一路点 Next（默认选项就行）。装好后右键桌面任意空白处 →「在终端中打开」，或者开始菜单找到 **Git Bash**。
- **macOS**：打开「终端」，输入 `git --version`，系统会提示安装开发者命令行工具，按提示安装即可。
- **Android / Ubuntu 手机环境（如 Termux 或 dsh-go 的 Ubuntu）**：`apt-get update && apt-get install -y git`。

安装完验证：

```bash
git --version
# 输出类似：git version 2.43.0  （说明装好了）
```

### 2. 配置你的名字和邮箱

Git 要求每次提交都署名是谁写的。**第一次用必须配置，否则 `commit` 会报错**：

```bash
git config --global user.name "你的英文名或昵称"
git config --global user.email "你的邮箱@example.com"
```

> [!tip] `--global` 是什么意思？
> 加上 `--global` 表示「对这台电脑上的我这个用户全局生效，以后所有仓库都用这个身份」，所以只用配这一次。如果以后某个项目想用别的邮箱，进那个仓库不带 `--global` 单独配一次即可。

### 3. 认识 4 个最常用的“查看类”命令（只看不改，随便敲不怕坏）

| 命令 | 作用 |
| --- | --- |
| `pwd` | 看我现在在哪个文件夹里（Windows PowerShell 同样支持） |
| `ls` | 看当前文件夹里有什么文件 |
| `cd 文件夹名` | 进入某个文件夹；`cd ..` 返回上一级 |
| `clear`（或 `cls`） | 清空屏幕，看着清爽 |

> [!warning] 路径带空格或中文怎么办？
> 命令行里路径中有空格要用引号包起来，例如 `cd "我的 项目"`。在手机 Ubuntu 环境里注意 `/sdcard` 这类外部存储挂载目录有一些特殊限制（第十一章专门讲，都是我自己踩过的坑）。

---

## 三、核心四步：在本地仓库里完成第一次提交

找个地方新建一个练习文件夹开始试：

### 1. 进入文件夹并初始化仓库

```bash
mkdir git-playground
cd git-playground
git init
```

执行 `git init` 后，文件夹里会多出一个**隐藏的 `.git` 文件夹**——它就是 Git 存所有历史快照和记录的地方。
> [!warning] `.git` 文件夹千万别手贱删！
> 删掉 `.git`，你所有的提交历史就没了（只剩当前文件还在）。正常文件夹和 Git 仓库的唯一区别就是有它。

此时运行 `git status`，你会看到 `On branch main`、`No commits yet`（还没有任何提交）。

### 2. 创建文件并理解「三区模型」

新建一个叫 `hello.txt` 的文件，写上两行字。Git 里文件有三个状态区，新手理解了这个图就通了 80%：

```text
工作区 (Working Directory)          暂存区 (Staging Area)           仓库 (Repository)
你正在编辑的文件文件夹      git add   →    准备这次提交的清单    git commit  →   永久拍下的历史快照
```

### 3. `add` 与 `commit`

```bash
git status            # 看看：hello.txt 是红色的 untracked（未跟踪）
git add hello.txt     # 把 hello.txt 放进「暂存区」（本次提交清单）
git status            # 再看：hello.txt 变绿了（changes to be committed）
git commit -m "第一次提交：创建 hello.txt"
```

- `git add 文件名`：指定加入哪个；想一次把当前目录所有改动都加进来用 `git add .`（点号表示当前目录）。
- `git commit -m "说明"`：正式拍快照。`-m` 后面引号里写**这次改了什么**（提交说明），养成写清楚的习惯（例如「修复登录按钮错位」而不是「111」）。

### 4. 再改一次，体验“后悔药”

打开 `hello.txt` 加一行字保存，然后：

```bash
git diff          # 看当前未提交改动和上一次快照相比哪里不同（+ 是新增，- 是删除）
git log --oneline # 看历史快照列表（每行一条，前面 7 位短哈希就是这次快照的身份证号）
```

输出大概长这样：
```text
a1b2c3d 第一次提交：创建 hello.txt
```
如果加完字没 commit，`git log` 里不会有新记录——**只有 `commit` 了才会进历史，光 `save` 文件不算**。

---

## 四、进阶一点的本地操作：后悔与回退

> [!caution] 新手最常问：写错了怎么撤回？
> 分「还没 commit」和「已经 commit」两种情况，对号入座：

| 场景 | 命令 | 会发生什么 |
| --- | --- | --- |
| 刚 `git add` 了不想提交的文件 | `git restore --staged 文件名` | 把它从暂存区拿出来，**文件内容不丢** |
| 改了文件想放弃这次修改（还没 add） | `git restore 文件名` | **会丢弃未提交修改**，恢复成上次 commit 的样子，慎用 |
| 刚刚 commit 的说明写错了/漏了一个文件 | 补好文件再 `git add` → `git commit --amend --no-edit` | **修改最后一次 commit**（还没 push 时随便用） |
| 想回到历史某个旧版本（还没 push） | `git reset --hard 短哈希` | **强制把仓库和文件退回那个版本**，它之后的提交都没了！用前先 `git log` 看清 |
| 已经把推送过的提交弄坏了 | `git revert 短哈希` | **生成一个「反向操作」的新 commit** 抵消它，不动历史，安全，已 push 也推荐用这个 |

> [!tip] 记住一个最安全的原则
> **已经 `push` 到 GitHub 给别人的东西，尽量不要用 `reset --hard` + 强推去抹掉历史，优先用 `git revert` 反向撤销。** 本地没推送过的东西随便折腾。另外强推（`--force`）是明确需要谨慎的危险操作，日常不要碰。

---

## 五、连接 GitHub：两种方式登录认证

GitHub 现在**不支持用账号密码直接 `git push`**，必须用下面两种之一：

### 方式 A：SSH 密钥（推荐，配一次永久免输密码，国内网络连接也最稳）

**原理**：在你的电脑上生成一对密钥（私钥 `id_ed25519` 留在电脑上绝不外传，公钥 `id_ed25519.pub` 贴给 GitHub）。连接时 GitHub 用公钥验证你电脑上的私钥。

```bash
# 1. 生成密钥（一路回车，不用设密码短语最省事；邮箱填你的 GitHub 邮箱）
ssh-keygen -t ed25519 -C "你的邮箱@example.com"

# 2. 查看公钥内容并复制（Windows PowerShell 用 type，Linux/macOS 用 cat）
cat ~/.ssh/id_ed25519.pub
```

接下来在浏览器操作：
1. 登录 GitHub → 右上角头像 → **Settings** → 左侧 **SSH and GPG keys** → **New SSH key**；
2. Title 随便写（比如 `My PC`），Key 框里粘贴刚才复制的整段 `ssh-ed25519 AAAA...` 文本 → **Add SSH key**。

测试连接：

```bash
ssh -T git@github.com
# 第一次会问 Are you sure you want to continue connecting? 输入 yes 回车
# 看到 Hi 你的用户名! You've successfully authenticated... 就是成功！
```

以后克隆/关联仓库都选 **SSH 地址**（`git@github.com:用户名/仓库名.git`），`git push` 直接过，不用输密码。

### 方式 B：HTTPS + Personal Access Token（个人访问令牌）

不想配密钥也可以用 HTTPS 地址（`https://github.com/用户名/仓库名.git`）。第一次 `push` 时：
- 用户名填 GitHub 用户名；
- **密码栏不能填登录密码**，要填 **Token**（令牌）。

获取 Token：GitHub 网页 → **Settings** → **Developer settings**（最底部）→ **Personal access tokens** → **Fine-grained tokens** 或 **Tokens (classic)** → Generate，权限勾选 `repo`（或对应仓库的 Contents Read/Write），生成后**立刻复制保存**（它只完整显示一次）。

> [!danger] Token 和私钥的安全红线（血泪教训）
> **绝对不要把 Token 或私钥写进代码文件里提交到仓库！** GitHub 安全扫描扫到泄露的 Token 会自动把它吊销，甚至被坏人拿去盗用你的账号或额度。
> - 要放进仓库给脚本读的配置，**一律走 GitHub Secrets**（第十章会教），代码里只写变量名；
> - 命令行历史里不小心输入过 Token，事后去 GitHub 把这个 Token 删掉重生成一个。

---

## 六、连接 GitHub 仓库：推送与拉取全流程

### 情况 A：本地已经写了一些文件，想传到一个全新的 GitHub 仓库

1. 浏览器打开 [github.com/new](https://github.com/new) 新建仓库：
   - **Repository name**：比如 `my-first-repo`（仓库名纯英文小写加连字符最省事）；
   - Public（公开，谁都能看）或 Private（私有，只有你和你邀请的人能看）；
   - **先不要勾「Add a README」**（因为本地已经有文件了，勾了会产生两个不同源头要合并）；
   - 点 **Create repository**。
2. 在本地文件夹终端里依次执行（关联远程仓库）：

```bash
git init                                  # 如果还没 init 过
git add .
git commit -m "Initial commit"
git branch -M main                        # 把主分支名字统一改为 main
git remote add origin git@github.com:你的用户名/my-first-repo.git
git push -u origin main
```

> [!tip] 这三行新出现的名词解释
> - `git branch -M main`：强制把当前分支改名为 `main`（GitHub 默认主分支叫 `main`，老版本 Git 默认叫 `master`，统一成 `main` 省心）。
> - `git remote add origin ...`：给远程地址起个别名 `origin`（约定俗成主仓库就叫 origin）。以后用 `git remote -v` 可以查看当前关联的远程地址。
> - `git push -u origin main`：把本地 `main` 分支推送到 `origin`；`-u` 是「记住对应关系」，**以后再推只需要打 `git push` 三个字就够了**！

### 情况 B：在 GitHub 上看到一个仓库，想下载到本地来改

```bash
git clone git@github.com:用户名/仓库名.git
cd 仓库名
```

`clone` 会一次性把代码**连同全部历史提交**下载下来，并且自动配好远程 `origin`。以后在本地改完提交就是日常三步循环：

```bash
git add -A
git commit -m "描述这次改了什么"
git push
```

**多设备/多人一起改时，动手前先拉一下最新代码**：
```bash
git pull origin main
```
`pull` = 把远程别人（或你在另一台设备上）新推的提交拿下来合并进你的本地。

> [!warning] push 被拒绝 `non-fast-forward` 怎么办？
> 提示 `Updates were rejected because the remote contains work that you do not have locally` 意思是：**远程有别人/另一台电脑新推的、你本地还没有的提交**。不要慌，更不要上来就强推！先执行 `git pull origin main` 把远程改动合下来，没冲突的话再 `git push` 就行了。

---

## 七、分支（Branch）：平行宇宙里大胆试

**分支是什么？** 主线（`main`）保持能用，你想试一个新功能怕改崩，就拉一条岔路出来改，改好了再合回主线，试砸了大不了把岔路删掉，主线毫发无损。

```bash
# 1. 查看当前所有本地分支（带 * 号的是当前所在分支）
git branch

# 2. 新建一个分支并切过去（一步搞定）
git switch -c feature/add-dark-mode

# 3. 在这个分支上正常改文件、add、commit（这些提交只记在岔路上）
git add -A
git commit -m "新增深色模式配色"

# 4. 切回主线
git switch main

# 5. 确认改得满意，把岔路合并回主线
git merge feature/add-dark-mode

# 6. 推送到 GitHub，并删掉已经用完的本地分支
git push
git branch -d feature/add-dark-mode
```

> [!note] 合并时提示 `CONFLICT (content): Merge conflict` 是冲突吗？别慌！
> 冲突意思是：**主线和这个分支改动了同一个文件的同一行**，Git 不知道听谁的，需要人拍板。
> 打开冲突文件，你会看到 Git 标记好的三段：
> ```text
> <<<<<<< HEAD
> 主线上的内容
> =======
> 分支上的内容
> >>>>>>> feature/add-dark-mode
> ```
> **怎么处理**：
> 1. 手动编辑这个文件，保留你要的部分，**把 `<<<<<<<`、`=======`、`>>>>>>>` 这三行标记符号删干净**；
> 2. `git add 冲突文件`；
> 3. 写一句说明再提交：`git commit -m "merge: 解决冲突"`。
> 只要文件名出现在 `git status` 的 `Unmerged paths` 下面，就说明还没处理完。

**团队协作玩法（Pull Request）**：不想直接推 `main`（比如开源项目给别人做贡献，或者自己的 `main` 受保护），可以推特性分支：
```bash
git switch -c fix/readme-typo
# ...改完提交...
git push -u origin fix/readme-typo
```
然后去 GitHub 仓库网页上点黄色提示条里的 **Compare & pull request** 开 PR（合并请求），在网页上审查通过后再点 **Merge pull request** 合进 `main`。

---

## 八、.gitignore 与开源规范：什么东西不要传上 GitHub？

`.gitignore` 是一个放在仓库根目录、名字叫 `.gitignore` 的纯文本文件，里面每行写一个规则，告诉 Git **这些文件别跟踪、别提交**。

典型例子（不同语言对照）：

```gitignore
# Node.js 项目
node_modules/

# Python
__pycache__/
*.pyc
.venv/

# C# / .NET
bin/
obj/

# 构建产物与环境
dist/
build/
*.log

# 环境与密钥（最重要！）
.env
secret.json
*.key
```

**必须记牢的三条**：
1. **依赖目录（`node_modules/`、`.venv/`、`bin/obj/`）和构建产物（`dist/`、`build/`）绝不提交**。它们体积巨大，而且别人拿到源码后运行 `npm install` 或 `dotnet build` 就能自己生成。仓库只提交源码 + 锁文件（`package-lock.json` / `pnpm-lock.yaml` / `packages.lock.json`）。
2. **`.gitignore` 只对「还没被 Git 跟踪」的文件生效**。如果一个文件已经被 commit 过了再往 `.gitignore` 里加，它还是会被跟踪！需要先执行 `git rm -r --cached 路径` 让它退出跟踪（保留本地文件），再 commit 一次。
3. 开源许可证与说明文件：公开项目建议带上 `LICENSE` 文件和 `README.md`（写清楚项目做什么、怎么安装运行、许可证是什么）。

---

## 九、GitHub Pages：零成本免费建个人静态网站

GitHub Pages 允许你把一个仓库里的 HTML（或编译产物）直接发布成一个网址 `https://你的用户名.github.io/仓库名/`，**免费、自动 HTTPS、不用买服务器**。纯静态 HTML/CSS/JS、Hexo、VitePress、Astro 都能托管（PHP、数据库后端等动态服务端代码跑不了）。

### 最简单的手动模式（适合纯 HTML）

1. 建一个公开仓库，放进 `index.html`（首页入口文件名必须是 `index.html`），push 上去。
2. 仓库 **Settings → Pages** → **Build and deployment** → **Source** 选 **Deploy from a branch** → Branch 选 `main` / 根目录 `/ (root)` → **Save**。
3. 等一两分钟刷新 Pages 设置页，顶部会显示你的访问网址。

### 进阶推荐：用 GitHub Actions 自动构建部署（像我这样做）

**GitHub Actions 是什么？** GitHub 给每个仓库免费提供的云端虚拟机。只要你在仓库里放一个 `.github/workflows/xxx.yml` 文件，它就能在你每次 `push` 时自动执行你写的命令（装依赖、跑构建、甚至**每天定时签到领积分**——我自己就写了一个 `AutoSignWorkBuddy` 仓库让它每天替我打卡）。

以 Astro 静态网站为例，`.github/workflows/deploy.yml` 骨架如下：

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:      # 允许在网页上手动点按钮触发

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - uses: actions/configure-pages@v5
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

配合的网页端设置：仓库 **Settings → Pages → Source** 必须选 **GitHub Actions**（如果选成了 Deploy from a branch，Actions 会报错或部署出 404）。

> [!caution] GitHub Pages 子路径最容易踩的坑
> 如果你仓库名**不叫** `用户名.github.io`，你的网址会带一个子路径后缀：`https://用户名.github.io/仓库名/`！
> - 如果你的 HTML 里写 `<link href="/style.css">`（以 `/` 开头），浏览器会去请求 `https://用户名.github.io/style.css`（**漏掉了 `/仓库名`**）→ 直接 404 没样式、破图！
> - 解决办法：用框架时配置 `base: '/仓库名'`（比如 Astro 的 `astro.config.mjs`）；纯手写 HTML 就把静态资源写成**相对路径** `style.css`。

---

## 十、GitHub Secrets：安全地在云端跑带密码的脚本

如果脚本需要 Token（比如调用签到接口、自动发布包），不要把密码写进 `.yml` 文件里！正确做法：

1. 仓库网页 → **Settings → Secrets and variables → Actions** → **New repository secret**；
2. Name 填比如 `MY_TOKEN`，Secret 粘贴你的 Token 值 → **Add secret**；
3. 在 `.yml` 工作流里通过环境变量引用：

```yaml
- name: Run my script
  env:
    MY_TOKEN: ${{ secrets.MY_TOKEN }}
  run: node checkin.mjs
```

这样密码存在 GitHub 的加密保险箱里，日志里即使被打印出来也会自动显示成 `***`。

**关于定时任务 `cron` 的两个常识**：
- 写法 `cron: '分 时 日 月 周'`，**GitHub Actions 用的是世界标准时间 UTC**！北京时间 = UTC + 8，所以北京时间每天早上 6:00 要写成 `cron: '0 22 * * *'`（前一天的 UTC 22 点）。
- 定时任务偶尔会有几分钟延迟，仓库如果超过 60 天没有任何 commit 活动，GitHub 可能会自动暂停定时任务——去 Actions 页面手动 Run workflow 一次就能唤醒。

---

## 十一、我在手机环境（/sdcard FUSE）里实测踩过的坑（附带避坑经验）

如果你也是在安卓手机上用 Termux、proot Ubuntu 或 dsh-go 折腾 Git，下面这几条实测经验能帮你省几小时：

1. **`/sdcard`（内部共享存储挂载）不支持 Linux 软链接（`ln -s`）和原生 `.so` 二进制库的加载！**
   - 症状：在 `/sdcard` 下 `npm install` 报权限错、`dotnet test` 报 `DllNotFoundException: e_sqlite3`、Python 虚拟环境建不起来。
   - **解法**：编译和安装依赖在原生文件系统目录里做（比如 `/tmp` 或 `$HOME`），代码在 `/sdcard` 和 `/tmp` 之间用 `cp -r` 复制，验证通过后再把改好的源码 `cp` 回去 `git add/commit/push`。
2. **不要把不想让云端看到的本地文件提交到公开仓库（比如手机防相册扫描的 `.nomedia`）**
   - 用手机本地 `.git/info/exclude` 文件（写法和 `.gitignore` 一样，但**只在本地生效、不会提交到仓库**）排除它们最干净。
3. **大文件与仓库体积**
   - 普通 `git push` 单文件超过 100MB 会被 GitHub 直接拒绝！音频、PDF、压缩包尽量控制在几 MB 以内，或者用 **Git LFS**、Release 附件、外链存储。超大媒体文件不要频繁反复提交——每次修改都会让 `.git` 历史永久膨胀。
4. **SSH 连不上 github.com 22 端口**
   - 某些网络限制 22 端口。可以测试让 SSH 走 443 端口：编辑 `~/.ssh/config` 加入：
     ```
     Host github.com
       Hostname ssh.github.com
       Port 443
     ```

---

## 十二、一页速查表（收藏这张就够日常用）

| 我想做什么 | 命令 |
| --- | --- |
| 查看当前状态（改了哪些、哪些在暂存区） | `git status` |
| 把所有改动加入暂存区 | `git add -A` |
| 提交一次快照 | `git commit -m "说明"` |
| 推送到远程 | `git push` |
| 拉取远程最新代码 | `git pull` |
| 克隆仓库到本地 | `git clone <url>` |
| 看历史（简洁版） | `git log --oneline` |
| 看还没提交的具体改动 | `git diff` |
| 把某个文件从暂存区撤回（保留文件内容） | `git restore --staged 文件` |
| 撤销已推送的某次提交（安全生成反向提交） | `git revert 短哈希` |
| 新建并切换分支 | `git switch -c 分支名` |
| 切换分支 | `git switch 分支名` |
| 合并分支到当前分支 | `git merge 分支名` |
| 看远程仓库地址 | `git remote -v` |

> [!success] 动手练一遍就毕业了
> 现在关掉这篇教程，打开终端按第二、三章在本地建一个练习仓库提交两次；再按第六章在 GitHub 建个私有仓库把文件推上去，然后试着故意改掉一句话再 `git revert` 撤回来。
> **练过一遍的手感，胜过看十遍教程。**

想接着学习 Markdown 怎么写漂亮 README 的话，可以去看我资料库里的 [[Markdown 写作与语法完整教程]]；想了解怎么用 GitHub Actions 玩自动化签到、配合手机搭建免费 AI 环境，看 [[零成本用上 DeepSeek Harness：WorkBuddy 插件 + GitHub Actions 自动签到 + dsh-go 手机部署全攻略]]。
