from neo4j import GraphDatabase

driver = GraphDatabase.driver(
    "bolt://localhost:7687",
    auth=("neo4j", "knowledge_graph_demo_2024")
)

def get_watched_movies(user):
    with driver.session() as session:
        result = session.run("""
            MATCH (u:User {name: $user})-[:WATCHED]->(m:Movie)
            RETURN m.title AS title
        """, user=user)

        return [r["title"] for r in result]