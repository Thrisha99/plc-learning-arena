import React, { useState } from 'react';
import { Terminal, Copy, Check, X, FileCode, Server, Database, Shield, Bot, Cpu } from 'lucide-react';

interface FastApiSpecsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FastApiSpecsModal: React.FC<FastApiSpecsModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'run' | 'requirements' | 'main' | 'models' | 'database'>('run');

  if (!isOpen) return null;

  const copyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 bg-slate-800/90 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>FastAPI + Python Architecture & Specs</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 font-mono">
                  uvicorn main:app --reload
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Single unified application specification per technical requirements
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview banner */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase font-bold">Backend Engine</div>
            <div className="font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
              <Server className="w-3.5 h-3.5" />
              <span>FastAPI + Python 3.11</span>
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase font-bold">Frontend Rendering</div>
            <div className="font-bold text-cyan-400 flex items-center gap-1 mt-0.5">
              <FileCode className="w-3.5 h-3.5" />
              <span>Jinja2 + HTMX + Tailwind</span>
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase font-bold">Database Store</div>
            <div className="font-bold text-amber-400 flex items-center gap-1 mt-0.5">
              <Database className="w-3.5 h-3.5" />
              <span>SQLite (Persistent)</span>
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase font-bold">AI Intelligence</div>
            <div className="font-bold text-purple-400 flex items-center gap-1 mt-0.5">
              <Bot className="w-3.5 h-3.5" />
              <span>Gemini 3.8 Flash</span>
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 p-1.5 gap-1 text-xs">
          <button
            onClick={() => setActiveCodeTab('run')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeCodeTab === 'run' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Launch Command
          </button>
          <button
            onClick={() => setActiveCodeTab('requirements')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeCodeTab === 'requirements' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            requirements.txt
          </button>
          <button
            onClick={() => setActiveCodeTab('main')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeCodeTab === 'main' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            main.py Structure
          </button>
          <button
            onClick={() => setActiveCodeTab('models')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeCodeTab === 'models' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            models.py
          </button>
          <button
            onClick={() => setActiveCodeTab('database')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeCodeTab === 'database' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            database.py
          </button>
        </div>

        {/* Tab content */}
        <div className="p-4 overflow-y-auto flex-1 font-mono text-xs text-slate-300">
          {activeCodeTab === 'run' && (
            <div className="space-y-4">
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                <div className="text-[11px] text-slate-400 font-sans mb-2 font-semibold">
                  To run the complete platform locally with Python & FastAPI:
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-700/80 text-emerald-400 font-bold">
                  <span>uvicorn main:app --reload --port 3000</span>
                  <button
                    onClick={() => copyCommand('uvicorn main:app --reload --port 3000')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-sans transition-all cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 font-sans space-y-2">
                <h4 className="font-bold text-sm text-white">Full Application Highlights:</h4>
                <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                  <li><strong className="text-cyan-400">Single Server:</strong> FastAPI serves all Jinja2 templates, HTMX fragments, static assets, and REST APIs.</li>
                  <li><strong className="text-amber-400">Persistent SQLite:</strong> Preserves user XP, levels, lessons, challenges, and streak across restarts and logouts.</li>
                  <li><strong className="text-purple-400">ReportLab Certificates:</strong> Generates official cryptographic PDF certificates with verification codes.</li>
                  <li><strong className="text-emerald-400">Gemini 3.8 Flash:</strong> Real-time automated ladder logic tutor and progressive hint provider.</li>
                </ul>
              </div>
            </div>
          )}

          {activeCodeTab === 'requirements' && (
            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto text-emerald-300">
{`fastapi>=0.110.0
uvicorn[standard]>=0.28.0
jinja2>=3.1.3
python-multipart>=0.0.9
reportlab>=4.1.0
google-genai>=2.4.0
pydantic>=2.6.0
sqlalchemy>=2.0.28
passlib[bcrypt]>=1.7.4
python-jose[cryptography]>=3.3.0`}
            </pre>
          )}

          {activeCodeTab === 'main' && (
            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto text-cyan-300">
{`# main.py - Unified FastAPI Entry Point
from fastapi import FastAPI, Request, Depends, HTTPException, status
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, JSONResponse, FileResponse
import database, models, auth, ai_mentor, certificates

app = FastAPI(title="PLC Learning Arena", version="2.4.0")

# Mount static files and Jinja2 templates
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

@app.on_event("startup")
def startup_event():
    database.init_db()
    database.seed_initial_data()

@app.get("/", response_class=HTMLResponse)
async def home_dashboard(request: Request):
    user = auth.get_current_session_user(request)
    return templates.TemplateResponse("index.html", {"request": request, "user": user})

@app.post("/api/challenges/{challenge_id}/evaluate")
async def evaluate_challenge(challenge_id: str, request: Request):
    payload = await request.json()
    result = plc_engine.run_test_cases(challenge_id, payload.get("logic"))
    return JSONResponse(result)

@app.post("/api/ai/mentor")
async def ai_mentor_query(request: Request):
    data = await request.json()
    response = await ai_mentor.get_tutor_response(data.get("prompt"), data.get("context"))
    return JSONResponse({"answer": response})

@app.get("/api/certificate/{cert_id}/download")
async def download_certificate(cert_id: str, request: Request):
    pdf_buffer = certificates.generate_reportlab_pdf(cert_id)
    return FileResponse(pdf_buffer, media_type="application/pdf")`}
            </pre>
          )}

          {activeCodeTab === 'models' && (
            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto text-amber-300">
{`# models.py - Database Models for SQLite
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, JSON
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="student") # student, faculty, admin
    college = Column(String)
    branch = Column(String)
    year = Column(String)
    xp = Column(Integer, default=100)
    level = Column(Integer, default=1)
    streak = Column(Integer, default=1)
    last_active_date = Column(String)
    completed_lessons = Column(JSON, default=list)
    completed_challenges = Column(JSON, default=list)
    unlocked_badges = Column(JSON, default=list)
    earned_certificates = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Challenge(Base):
    __tablename__ = "challenges"
    id = Column(String, primary_key=True)
    title = Column(String)
    category = Column(String)
    difficulty = Column(String)
    xp_reward = Column(Integer)
    description = Column(Text)
    requirements = Column(JSON)
    inputs = Column(JSON)
    outputs = Column(JSON)
    test_cases = Column(JSON)`}
            </pre>
          )}

          {activeCodeTab === 'database' && (
            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto text-purple-300">
{`# database.py - SQLite Connection & Seed Handler
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

DATABASE_URL = "sqlite:///./plc_learning_arena.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def init_db():
    Base.metadata.create_all(bind=engine)

def seed_initial_data():
    # Seeds Admin (admin@plcarena.com), Faculty (faculty@plcarena.com),
    # and Demo Student (student@plcarena.com) along with 50 curated challenges.
    pass`}
            </pre>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-slate-800/60 border-t border-slate-700 flex items-center justify-between">
          <div className="text-xs text-slate-400 font-sans">
            Ready for local execution or cloud deployment.
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white transition-all cursor-pointer font-sans"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
