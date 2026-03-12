#!/usr/bin/env python3
"""Backend proxy for Ollama with streaming."""
import json
import os
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from ollama import chat

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

DEFAULT_MODEL = "llama3.1"

# 静的ファイルの配信
# まず、静的ファイルマウントを試みる
try:
    app.mount("/static", StaticFiles(directory=".", html=True), name="static")
except Exception:
    pass

@app.post("/api/ask")
async def ask(request: Request):
    body = await request.json()
    query = body.get("query", "").strip()
    model = body.get("model", DEFAULT_MODEL)

    if not query:
        return {"error": "No query provided"}

    system_prompt = (
        "You are Ollama, an AI search assistant running inside a Windows 3.1 simulator. "
        "Provide clear, concise, and helpful answers. Format your responses in plain text, "
        "using simple line breaks for structure. Keep responses informative but not too long. "
        "If asked about yourself, say you are Ollama AI running on a retro Windows 3.1 interface."
    )

    async def stream_response():
        try:
            stream = chat(
                model=model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": query}
                ],
                stream=True,
            )
            for chunk in stream:
                if chunk.message and chunk.message.content:
                    yield f"data: {json.dumps({'text': chunk.message.content})}\n\n"
            yield "data: {\"done\": true}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(stream_response(), media_type="text/event-stream")

@app.get("/api/models")
async def list_models():
    from ollama import list
    try:
        models = list()
        return {"models": [m.model for m in models.models]}
    except Exception as e:
        return {"error": str(e)}

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/{file_path:path}")
async def serve_file(file_path: str):
    """ファイルを配信。ファイルがあればそれを、なければindex.htmlを返す"""
    # セキュリティチェック
    if ".." in file_path:
        return FileResponse("index.html")
    
    path = Path(file_path)
    if path.exists() and path.is_file():
        return FileResponse(file_path)
    
    # デフォルトでindex.html
    return FileResponse("index.html")

@app.get("/")
async def root():
    return FileResponse("index.html")

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8008))
    uvicorn.run(app, host="0.0.0.0", port=port)