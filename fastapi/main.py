from fastapi import FastAPI, HTTPException, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import sessionmaker, Session, relationship, declarative_base
import google.generativeai as genai
import asyncio
import os
import datetime
import uuid
from dotenv import load_dotenv

load_dotenv()

# Database Setup
SQLALCHEMY_DATABASE_URL = "sqlite:///./chatbot.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class ChatSession(Base):
    __tablename__ = "sessions"
    id = Column(String, primary_key=True, index=True)
    title = Column(String, default="New Chat")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan")

class ChatMessage(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"))
    role = Column(String)  # 'user' or 'bot'
    content = Column(Text)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    session = relationship("ChatSession", back_populates="messages")

Base.metadata.create_all(bind=engine)

# Gemini Setup
api_key = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=api_key)
model = genai.GenerativeModel('gemini-3-flash-preview')

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependencies
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ChatRequest(BaseModel):
    message: str

class RenameRequest(BaseModel):
    title: str

@app.get("/sessions")
def get_sessions(db: Session = Depends(get_db)):
    return db.query(ChatSession).order_by(ChatSession.created_at.desc()).all()

@app.post("/sessions")
def create_session(db: Session = Depends(get_db)):
    session_id = str(uuid.uuid4())
    new_session = ChatSession(id=session_id)
    db.add(new_session)
    db.commit()
    return new_session

@app.get("/sessions/{session_id}/messages")
def get_messages(session_id: str, db: Session = Depends(get_db)):
    msgs = db.query(ChatMessage).filter(ChatMessage.session_id == session_id).order_by(ChatMessage.timestamp.asc()).all()
    return [{"role": m.role, "content": m.content} for m in msgs]

@app.put("/sessions/{session_id}")
def rename_session(session_id: str, request: RenameRequest, db: Session = Depends(get_db)):
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session: raise HTTPException(status_code=404)
    session.title = request.title
    db.commit()
    return session

@app.delete("/sessions/{session_id}")
def delete_session(session_id: str, db: Session = Depends(get_db)):
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session: raise HTTPException(status_code=404)
    db.delete(session)
    db.commit()
    return {"status": "deleted"}

async def generate_gemini_stream(message: str, session_id: str):
    db = SessionLocal()
    try:
        # Save user message immediately to the database
        user_msg = ChatMessage(session_id=session_id, role='user', content=message)
        db.add(user_msg)
        db.commit()

        # Update initial session title if it's still generic
        session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
        if session and session.title == "New Chat":
            session.title = message[:30] + ("..." if len(message) > 30 else "")
            db.commit()

        full_response = ""
        response = model.generate_content(message, stream=True)
        
        # Micro-chunking logic for character-level streaming response
        for chunk in response:
            if hasattr(chunk, 'text') and chunk.text:
                text_chunk = chunk.text
                full_response += text_chunk
                for char in text_chunk:
                    yield char
                    await asyncio.sleep(0.005)
        
        # Once stream finishes, save bot's full answer to specific SQLite session
        bot_msg = ChatMessage(session_id=session_id, role='bot', content=full_response)
        db.add(bot_msg)
        db.commit()
    except Exception as e:
        print(f"Error in stream: {e}")
        yield f" Error processing request: {str(e)}"
    finally:
        db.close()

@app.post("/chat/{session_id}")
async def chat(session_id: str, request: ChatRequest, db: Session = Depends(get_db)):
    # Verify session existence before starting stream
    session_exists = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session_exists:
        raise HTTPException(status_code=404, detail="Session not found")
    return StreamingResponse(generate_gemini_stream(request.message, session_id), media_type="text/plain")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

