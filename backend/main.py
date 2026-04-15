from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from rag_service import ask_ai

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow all (for dev)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/ask")
def ask(user: str, question: str):
    answer = ask_ai(user, question)
    return {"answer": answer}