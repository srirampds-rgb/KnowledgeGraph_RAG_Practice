# 🎬 Movie Knowledge Graph Assistant

A premium, Knowledge Graph-backed AI Movie Assistant. This project leverages **Neo4j** for structured data storage and **OpenAI's RAG (Retrieval-Augmented Generation)** flow to provide intelligent, context-aware movie recommendations.

## 🏗️ Project Architecture
- **Frontend**: React + Vite (Vanilla CSS)
- **Backend**: Python FastAPI
- **Database**: Neo4j (Knowledge Graph)
- **AI Engine**: OpenAI GPT-4o-mini + Text Embeddings

---

## 🛠️ Setup & Installation

### 1. Prerequisites
- **Node.js** (v18+)
- **Python** (3.10+)
- **Neo4j** (Running locally or on Aura)
- **OpenAI API Key**

### 2. Database Configuration (Neo4j)
Ensure your Neo4j instance is running on:
- **URL**: `bolt://localhost:7687`
- **Username**: `neo4j`
- **Password**: `knowledge_graph_demo_2024` (or update in `backend/neo4j_service.py`)

### 3. Environment Variables
Create a `.env` file in the **project root** directory:
```env
OPENAI_API_KEY=your_openai_api_key_here
```

---

## 🚀 Running the Project

### Phase A: Backend (FastAPI)
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Setup and activate Virtual Environment:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate  # Windows
   source venv/bin/activate  # Mac/Linux
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server:
   ```bash
   python main.py
   ```
   *The backend will be available at `http://localhost:8000`*

### Phase B: Frontend (React)
1. Navigate back to the project root:
   ```bash
   cd ..
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The UI will be available at `http://localhost:5173`*

---

## 🧪 Seeding Initial Data
If your database is empty, you can seed it with the initial movie catalog and user profiles:
1. Ensure the backend dependencies are installed.
2. From the project root, run the JavaScript seed script (if applicable) or re-run the Neo4j setup logic.
   *Currently, the projects seeds via `node src/db/seed.js` (requires node environment).*

---

## ✨ Features
- **Semantic Recommendations**: Finds movies similar to your watchlist using Vector Similarity Search.
- **RAG Chat**: Uses GPT-4o to answer questions based strictly on the Knowledge Graph context.
- **Premium UI**: Polished design with loading states and smooth transitions.

---
