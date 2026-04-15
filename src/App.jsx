import { useState, useEffect, useCallback } from 'react'
import neo4j from "neo4j-driver"

// Neo4j Driver Setup
const driver = neo4j.driver(
  "bolt://localhost:7687", 
  neo4j.auth.basic("neo4j", "knowledge_graph_demo_2024")
)

function App() {
  const [users, setUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [movies, setMovies] = useState([])
  const [watchedTitles, setWatchedTitles] = useState(new Set())
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Initial data fetch (Users and All Movies)
  useEffect(() => {
    let isMounted = true
    const init = async () => {
      const session = driver.session()
      try {
        const userRes = await session.run("MATCH (u:User) RETURN u.name AS name ORDER BY name")
        const movieRes = await session.run("MATCH (m:Movie) RETURN m.title AS title ORDER BY title")
        
        if (!isMounted) return
        
        const fetchedUsers = userRes.records.map(r => r.get('name'))
        setUsers(fetchedUsers)
        setMovies(movieRes.records.map(r => r.get('title')))
        
        if (fetchedUsers.length > 0) {
          setCurrentUser(fetchedUsers[0])
        }
      } catch (err) {
        if (isMounted) setError(err.message)
      } finally {
        await session.close()
        if (isMounted) setLoading(false)
      }
    }
    init()
    return () => { isMounted = false }
  }, [])

  // User-specific data fetch
  const fetchUserData = useCallback(async (userName) => {
    if (!userName) return
    const session = driver.session()
    try {
      // Get watched movies for this user
      const watchedRes = await session.run(
        "MATCH (u:User {name: $userName})-[:WATCHED]->(m:Movie) RETURN m.title AS title",
        { userName }
      )
      const watched = new Set(watchedRes.records.map(r => r.get('title')))
      setWatchedTitles(watched)

      // Get recommendations (Movies NOT watched by this user)
      const recRes = await session.run(
        `MATCH (m:Movie) 
         WHERE NOT (m)<-[:WATCHED]-(:User {name: $userName}) 
         WITH m, rand() AS r ORDER BY r LIMIT 3 
         RETURN m.title AS title`,
        { userName }
      )
      setRecommendations(recRes.records.map(r => r.get('title')))
    } catch (err) {
      console.error("Fetch Error:", err)
    } finally {
      await session.close()
    }
  }, [])

  useEffect(() => {
    fetchUserData(currentUser)
  }, [currentUser, fetchUserData])

  const toggleWatched = async (movieTitle) => {
    if (!currentUser) return
    const isWatched = watchedTitles.has(movieTitle)
    const session = driver.session()
    
    try {
      if (isWatched) {
        // Remove relationship
        await session.run(
          "MATCH (u:User {name: $userName})-[r:WATCHED]->(m:Movie {title: $movieTitle}) DELETE r",
          { userName: currentUser, movieTitle }
        )
      } else {
        // Add relationship
        await session.run(
          "MATCH (u:User {name: $userName}), (m:Movie {title: $movieTitle}) MERGE (u)-[:WATCHED]->(m)",
          { userName: currentUser, movieTitle }
        )
      }
      // Refresh local state
      await fetchUserData(currentUser)
    } catch (err) {
      alert("Database error: " + err.message)
    } finally {
      await session.close()
    }
  }

  if (loading) return <div className="main-content"><h1>Syncing Knowledge Graph...</h1></div>
  if (error) return <div className="main-content"><h1>Connection Error: {error}</h1></div>

  return (
    <div className="container">
      {/* Sidebar: User Selection */}
      <aside className="sidebar">
        <h2 className="sidebar-title">MovieTracker</h2>
        <div className="user-list">
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Select Profile</p>
          {users.map(name => (
            <button 
              key={name}
              className={`user-btn ${currentUser === name ? 'active' : ''}`}
              onClick={() => setCurrentUser(name)}
            >
              <span style={{ opacity: 0.6 }}>👤</span> {name}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header style={{ marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Outfit' }}>Welcome back, {currentUser}!</h1>
          <p style={{ color: 'var(--text-muted)' }}>Explore the movie catalog and track your progress.</p>
        </header>

        <div className="layout-grid">
          {/* Movie Catalog */}
          <section className="card">
            <h3 className="section-title">🎬 Movie Catalog</h3>
            <div className="movie-list">
              {movies.map(title => (
                <div key={title} className={`movie-item ${watchedTitles.has(title) ? 'is-watched' : ''}`}>
                  <span className="movie-title">{title}</span>
                  <button 
                    className={`btn-toggle ${watchedTitles.has(title) ? 'unwatch' : 'watch'}`}
                    onClick={() => toggleWatched(title)}
                  >
                    {watchedTitles.has(title) ? '✕ Unwatch' : '+ Mark Watched'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Recommendations Sidebar */}
          <aside>
            <section className="card" style={{ marginBottom: '2rem' }}>
              <h3 className="section-title">✨ Recommended for you</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Movies you haven't seen yet</p>
              <div>
                {recommendations.map(title => (
                  <div key={title} className="rec-item">
                    <div className="rec-title">{title}</div>
                    <div className="rec-meta">Based on your watchlist</div>
                  </div>
                ))}
                {recommendations.length === 0 && <p>You've seen everything! 🎉</p>}
              </div>
            </section>

            <section className="card" style={{ background: 'linear-gradient(135deg, #f5f3ff, #fdf2f8)', border: 'none' }}>
              <h3 className="section-title">📊 Your Stats</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{watchedTitles.size}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Movies watched in total</p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default App
