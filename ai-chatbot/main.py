from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="GroupWare AI Assistant")

class ChatRequest(BaseModel):
    user_id: int
    question: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/chat")
def chat(request: ChatRequest):
    # TODO: retrieve only documents the requesting user is authorized to see.
    return {"answer": "챗봇 연동 전입니다.", "sources": []}
