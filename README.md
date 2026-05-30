# BlockX

[English](#english) | [日本語](#日本語) | [简体中文](#简体中文) | [繁體中文](#繁體中文)

---

## English

An open-source Tampermonkey userscript that adds a one-click **block** button to every reply on X.com, eliminating the tedious manual block flow.

![Demo](demo.gif)

### Why this?

Many browser extensions offer similar features, but most are compiled closed-source programs that are difficult to audit. This project is fully open-source and transparent.

The original plan was to use a local 0.6B LLM to automatically detect and block bots, but local hardware wasn't powerful enough to run it smoothly. For now, the focus is the core feature: **a `block` button on every reply** — let your own eyes judge.

### Installation

1. Install the [Tampermonkey](https://www.tampermonkey.net/) browser extension
2. Open the link below in your browser and click **Install**:

```
https://raw.githubusercontent.com/jayden-sudo/blockX/main/script.user.js
```

3. Open any post page on X.com — a `block` button will appear on each reply.

> Only active on post detail pages: `x.com/{user}/status/{id}`

---

## 日本語

X.com のすべての返信にワンクリックでブロックできるボタンを追加する、オープンソースの Tampermonkey ユーザースクリプトです。

### なぜ作ったか

類似機能のブラウザ拡張機能はいくつかありますが、コンパイル済みのクローズドソースが多く、コードの安全性を確認しにくい状況です。本プロジェクトは完全にオープンソースです。

当初はローカルの 0.6B 大規模言語モデルでボットを自動検出・ブロックする予定でしたが、手元のマシンでは十分な性能が出なかったため、まずはコア機能である**返信への `block` ボタン追加**に集中しています。

### インストール方法

1. ブラウザ拡張機能 [Tampermonkey](https://www.tampermonkey.net/) をインストール
2. 以下のリンクをブラウザで開き、**インストール**をクリック：

```
https://raw.githubusercontent.com/jayden-sudo/blockX/main/script.user.js
```

3. X.com の投稿ページを開くと、各返信に `block` ボタンが表示されます。

> 投稿詳細ページ（`x.com/{user}/status/{id}`）のみ有効

---

## 简体中文

一个运行在 Tampermonkey 上的开源脚本，为 X.com 的每条回复添加一键屏蔽按钮，彻底告别繁琐的手动屏蔽流程。

### 为什么做这个？

市面上已有一些类似功能的浏览器插件，但它们大多是已编译的闭源程序，难以审计代码安全性。本项目完全开源，代码逻辑一目了然。

最初计划接入本地 0.6B 大模型自动识别并屏蔽机器人，但受限于本机性能，运行不够流畅，因此目前先聚焦于核心需求：**在每条回复旁添加一个 `block` 按钮**，剩下的交给人眼判断。

### 使用方法

1. 安装浏览器插件 [Tampermonkey](https://www.tampermonkey.net/)
2. 在浏览器中打开以下链接，点击「安装」即可：

```
https://raw.githubusercontent.com/jayden-sudo/blockX/main/script.user.js
```

3. 打开任意 X.com 帖子页面，每条回复右上角会出现 `block` 按钮，点击后自动完成屏蔽。

> 仅在帖子详情页（`x.com/{user}/status/{id}`）生效

---

## 繁體中文

一個運行在 Tampermonkey 上的開源腳本，為 X.com 的每條回覆新增一鍵封鎖按鈕，徹底告別繁瑣的手動封鎖流程。

### 為什麼做這個？

市面上已有一些類似功能的瀏覽器擴充套件，但大多是已編譯的閉源程式，難以稽核程式碼安全性。本專案完全開源，程式碼邏輯一目了然。

最初計劃串接本地 0.6B 大型語言模型自動辨識並封鎖機器人，但受限於本機效能，執行不夠流暢，因此目前先聚焦於核心需求：**在每條回覆旁新增一個 `block` 按鈕**，其餘交由人眼判斷。

### 使用方法

1. 安裝瀏覽器擴充套件 [Tampermonkey](https://www.tampermonkey.net/)
2. 在瀏覽器中開啟以下連結，點擊「安裝」即可：

```
https://raw.githubusercontent.com/jayden-sudo/blockX/main/script.user.js
```

3. 開啟任意 X.com 貼文頁面，每條回覆右上角會出現 `block` 按鈕，點擊後自動完成封鎖。

> 僅在貼文詳情頁（`x.com/{user}/status/{id}`）生效

