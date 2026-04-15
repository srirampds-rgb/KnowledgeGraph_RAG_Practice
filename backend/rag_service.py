from neo4j_service import get_watched_movies
from openai import OpenAI
import os
from dotenv import load_dotenv

# Load environment variables from the root .env file
load_dotenv(dotenv_path="../.env")

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def ask_ai(user, question):
    movies = get_watched_movies(user)

    print("Movies watched list :: ", movies)

    prompt = f"""
    User watched: {', '.join(movies)}

    Question: {question}

    Suggest movies the user may like.
    """

    print("Prompt :: ", prompt)

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )

    return response.choices[0].message.content