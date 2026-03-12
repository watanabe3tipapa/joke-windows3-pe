# joke-windows3-pe 使い方ガイド

Windows 3.1 風のレトロUIで Ollama を使うジョークアプリです。

## 前提

- Python 3.10+
- [uv](https://github.com/astral-sh/uv) がインストール済み
- [Ollama](https://ollama.com/) がインストール・起動済み

## インストール（uv を使用）

1. uv で仮想環境を作成し、パッケージをインストール:
   ```bash
   uv venv
   uv pip install fastapi uvicorn ollama python-multipart
   ```

2. Ollama が起動していることを確認:
   ```bash
   ollama serve
   ollama list
   ```

## 起動

1. バックエンドを起動:
   ```bash
   uv run python api_server.py
   ```

2. ブラウザでアクセス:
   ```
   http://localhost:8000
   ```

## 使い方

1. ブラウザで開くと、Windows 3.1 の起動画面が表示される
2. デスクトップが表示されたら、メッセージを入力
3. AI（Ollama）がレトロなUIで回答を返す

## API

### チャット

```
POST /api/ask
Content-Type: application/json

{
  "query": "あなたの質問",
  "model": "llama3.1"
}
```

### モデル一覧

```
GET /api/models
```

## カスタマイズ

### モデル変更

`api_server.py` の `DEFAULT_MODEL` を変更:
```python
DEFAULT_MODEL = "あなたの使いたいモデル"
```

### ポート変更

起動時または環境変数で指定:
```bash
PORT=8080 python api_server.py
```

## トラブルシュート

### "Cannot connect to Ollama"

- `ollama serve` が起動しているか確認
- Ollama のポート確認（デフォルト: 11434）

### 回答がない

- モデルがダウンロードされているか確認: `ollama list`
- なければDL: `ollama pull llama3.1`

### 画面が動かない

- ブラウザの開発者ツールでコンソールエラー確認
- バックエンドが正常に起動しているか確認