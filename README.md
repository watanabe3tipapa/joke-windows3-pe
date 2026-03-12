[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-0.1.0-green.svg)](https://github.com/watanabe3tipapa/joke-windows3-pe)

# JOKE APP "ollama - windows 3.x"

Windows 3.1 風のレトロなUIを持つ Ollama AIアシスタントです。

## 概要

Ollama を Windows 3.1 風のレトロなインターフェースで使えるジョークアプリ（ただし機能は本格的）。

- **フロントエンド**: HTML/CSS/JS（Windows 3.1 風デザイン）
- **バックエンド**: FastAPI + Python（Ollama プロキシ）
- **AI**: Ollama（デフォルト: llama3.1）

## 前提

- Python 3.10+
- [uv](https://github.com/astral-sh/uv) がインストール済み
- [Ollama](https://ollama.com/) がインストール・起動済み

## クイックスタート（uv を使用）

1. リポジトリをクローン:
   ```bash
   cd <あなたの任意のパス>/joke-windows3-pe
   ```

2. uv で仮想環境を作成し、パッケージをインストール:
   ```bash
   uv venv
   uv pip install fastapi uvicorn ollama python-multipart
   ```

3. Ollama を起動:
   ```bash
   ollama serve
   ```

4. バックエンドを起動:
   ```bash
   uv run python api_server.py
   ```
　　（不調時は）
   ```bash
   pkill -f api_server.py
   uv run python api_server.py
   ```
5. ブラウザでアクセス:
   ```
   http://localhost:8008
   ```

## 構成（主なもの）

```
joke-windows3-pe/
├── README.md           # このファイル
├── index.html          # メイン画面
├── style.css          # Windows 3.1 風スタイル
├── app.js             # フロントエンドロジック
└── api_server.py      # FastAPI バックエンド
```

## 環境変数

| 変数 | 説明 | デフォルト |
|------|------|------------|
| `OLLAMA_MODEL` | 使用するモデル名 | `llama3.1` |
| `PORT` | サーバーポート | `8000` |


### 接続エラー

Ollama が起動していることを確認:
```bash
ollama list
```

### モデルがない場合

モデルをダウンロード（例：llama3.1）:
```bash
ollama pull llama3.1
```

## 使い方ガイド

[GitHub pages](https://watanabe3tipapa.github.io/joke-windows3-pe/USAGE.html) 

## ライセンス

MIT
