[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-0.1.0-green.svg)](https://github.com/watanabe3tipapa/joke-windows3-pe)

# JOKE APP "ollama - windows 3.x"

Windows 3.1 風のレトロなUIを持つ Ollama AIアシスタントです。

## 概要

Ollama を Windows 3.1 風のレトロなインターフェースで使えるジョークアプリ（ただし機能は本格的）。

- フロントエンド: HTML/CSS/JS（Windows 3.1 風デザイン）
- バックエンド: FastAPI + Python（Ollama プロキシ）
- AI: Ollama（デフォルト設定では llama3.1 が指定されています）

## 主な構成

リポジトリに含まれる主なファイル:

```
joke-windows3-pe/
├── README.md           # このファイル
├── index.html          # メイン画面
├── style.css           # Windows 3.1 風スタイル
├── app.js              # フロントエンドロジック
└── api_server.py       # FastAPI バックエンド
```

ドキュメントページ（使い方ガイド）が GitHub Pages にあります:

https://watanabe3tipapa.github.io/joke-windows3-pe/USAGE.html

## 前提条件

- Python 3.10+
- uv（リポジトリ内で uv の利用を前提とした手順があります）
- Ollama がインストール・起動済み

pyproject.toml に依存関係として fastapi, uvicorn, ollama, python-multipart が記載されています。

## クイックスタート（リポジトリ内の手順を要約）

以下は既存 README に記載されている手順です。環境によっては適宜読み替えてください。

1. リポジトリの作業ディレクトリへ移動:
   ```bash
   cd <任意のパス>/joke-windows3-pe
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
   （不調時の例として既存 README に次のコマンドが記載されています）
   ```bash
   pkill -f api_server.py
   uv run python api_server.py
   ```

5. ブラウザでアクセス:
   ```
   http://localhost:8008
   ```

注意: 実行中のポートは環境や設定により異なる可能性があります。実際に使用するポートを確認してください。

## 環境変数（既存 README の記載）

| 変数 | 説明 | デフォルト |
|------|------|------------|
| `OLLAMA_MODEL` | 使用するモデル名 | `llama3.1` |
| `PORT` | サーバーポート | `8000` |

注意: README 内に PORT のデフォルトとして 8000 と記載がある一方で、クイックスタートではブラウザアクセス先に http://localhost:8008 が示されています。実際の動作ポートは起動時の設定や環境変数を確認してください。

## 接続時の確認・トラブルシュート（README に基づく）

- Ollama が起動しているか確認:
  ```bash
  ollama list
  ```

- モデルがない場合の例（README に記載）:
  ```bash
  ollama pull llama3.1
  ```

## 使い方ガイド

詳細な使い方は GitHub Pages のドキュメントをご参照ください:

https://watanabe3tipapa.github.io/joke-windows3-pe/USAGE.html

## 開発・保守状態

- 最終更新: 2026-03-12（リポジトリメタデータに基づく）
- アーカイブされていません（archived: false）

## ライセンス

MIT
