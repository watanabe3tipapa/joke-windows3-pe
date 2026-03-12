# joke-windows3-pe 使い方ガイド

Windows 3.1 風のレトロUIで Ollama を使うジョークアプリです。


![](./IMG-OI.jpg)



## 前提

- [Ollama](https://ollama.com/) がインストール・起動済み
- ブラウザ

## インストール

1. Ollama が起動していることを確認:
   ```bash
   ollama serve
   ollama list
   ```

## 起動

ブラウザでアクセス:
```
http://localhost:8000
```

## 使い方

1. ブラウザで開くと、Windows 3.1 の起動画面が表示される
2. デスクトップが表示されたら、「Ollama」アイコンをダブルクリック
3. 使いたいモデルを選択（Qwen3:8b, llama3.1:latest, Gemma:latest, Mistral:latest など）
4. メッセージを入力して「Ask」をクリック
5. AI（Ollama）がレトロなUIで回答を返す

## トラブルシュート

### "Cannot connect to Ollama"

- `ollama serve` が起動しているか確認
- Ollama のポート確認（デフォルト: 11434）

### 回答がない

- モデルがダウンロードされているか確認: `ollama list`
- なければDL: `ollama pull llama3.1`

### 画面が動かない

- ブラウザの開発者ツールでコンソールエラー確認
