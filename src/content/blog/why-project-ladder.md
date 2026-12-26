---
title: 为什么想做 Project-Ladder（阶梯计划）
description: 关于我的 ToDo 软件项目：把大目标拆成一级级台阶，每天只走一级。
tags:
  - 项目记录
  - C#
---

## 起因

很多计划（比如「学好一门课」「做一个软件」）太大，直接写在待办清单里会让人不知道从哪下手。所以我做了 **Project-Ladder（阶梯计划）**，思路是把大目标拆成一级级小台阶。

## 目前做到了哪一步

- 用 **C# / .NET 8** 写了平台无关的核心层（任务校验、四象限、重复规则）。
- 数据存在本地 **SQLite** 里，支持 JSON 导出导入和回收站（软删除）。
- 已经有一个能跑的命令行版本 `ladder`，安卓和 Windows 界面还在开发中。

项目源码：[GitHub · Project-Ladder](https://github.com/ahhhhhn0Q932/Project-Ladder)。

## 接下来想做什么

先把本地 UI 做出来，再考虑多设备同步。后面有新进展会更新在主页的「作品栏」里，也欢迎看看 [[welcome]] 了解这个网站。
