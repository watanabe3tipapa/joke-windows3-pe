#!/usr/bin/env python3
"""Backend proxy for Ollama with streaming."""
import json
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from ollama import chat

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

DEFAULT_MODEL = "llama3.1"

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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
