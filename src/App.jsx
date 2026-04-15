import { useState } from "react";

/**
 * App Component - AI Movie Assistant
 * A premium interface for interacting with the Neo4j-backed RAG system.
 */
function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  /**
   * Fetches AI response from the FastAPI backend.
   */
  const askAI = async () => {
    if (!question.trim()) return;
    
    setLoading(true);
    setAnswer("");
    
    try {
      const res = await fetch(
        `http://localhost:8000/ask?user=Nivetha&question=${encodeURIComponent(question)}`
      );
      if (!res.ok) throw new Error("Backend connection failed");
      
      const data = await res.json();
      setAnswer(data.answer);
    } catch (err) {
      setAnswer("⚠️ Error: Could not connect to the AI Assistant. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') askAI();
  };

  return (
    <div className="app-container">
      <div className="card">
        <header className="header">
          <h2><span>🎬</span> Movie Assistant</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Ask anything about your knowledge graph
          </p>
        </header>

        <div className="input-group">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Try: 'Suggest some space movies I haven't seen'"
            disabled={loading}
          />
          <button onClick={askAI} disabled={loading || !question.trim()}>
            {loading ? "Thinking..." : "Ask AI"}
          </button>
        </div>

        <div className="answer-container">
          <span className="answer-label">AI Response</span>
          {loading ? (
            <p className="answer-text">
              <span className="loading-dots">Searching Graph</span>
            </p>
          ) : answer ? (
            <p className="answer-text">{answer}</p>
          ) : (
            <p className="empty-state">Your answer will appear here...</p>
          )}
        </div>
      </div>
      
      <footer style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
        Powered by Neo4j Knowledge Graph & GPT-4o
      </footer>
    </div>
  );
}

export default App;