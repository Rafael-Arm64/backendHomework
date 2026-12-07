from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel

app = FastAPI()

movies = [
    {
     "id": 1,
     "title": "Inception",
     "director": "Christopher Nolan",
     "year": 2010
     }
]

class MoviesCreate(BaseModel):
    title: str
    director: str
    year: int 

@app.get("/movies")
def get_movies(min_year: int | None= None, director: str | None = None):
    result = movies

    if min_year is not None:
        result = [movie for movie in result if movie["year"] >= min_year]

    if director is not None:
        result = [
            movie for movie in result
            if director.lower() in movie["director"].lower()
        ]
    return result

@app.get("/movies/{id}")
def get_movies_by_id(id: int):
    for movie in movies:
        if movie["id"] == id: 
            return movie
        
    raise HTTPException(status_code=404, detail="Movie not found")

@app.post("/movies", status_code=201)
def create_movie(movie_data: MoviesCreate):
    new_id = len(movies) + 1
    new_movie = {
        "id": new_id,
        "title": movie_data.title,
        "director": movie_data.director,
        "year": movie_data.year
    }

    movies.append(new_movie)

    return new_movie

@app.put("/movies/{id}")
def replace_movies(id: int, movie_data: MoviesCreate):
    for index, movie in enumerate(movies):
        if movie["id"] == id:
            updated_movie = {
                "id": id,
                "title": movie_data.title,
                "director": movie_data.director,
                "year": movie_data.year
            }

            movies[index] = updated_movie
            return updated_movie
    raise HTTPException(status_code=404, detail="Movie not found")

class MovieUpdate(BaseModel):
    title: str | None = None
    director: str | None = None
    year: int | None = None

@app.patch("/movies/{id}")
def patch_movie(id: int, movie_data: MovieUpdate):
    for movie in movies:
        if movie["id"] == id:
            update_data = movie_data.model_dump(exclude_unset=True)

            for key, value in update_data.items():
                movie[key] = value

            return movie
    raise HTTPException(status_code=404, detail="Movie not found")

@app.delete("/movies/{id}", status_code=204)
def delete_movie(id: int):
    for index, movie in enumerate(movies):
        if movie["id"] == id:
            movies.pop(index)
            return Response(status_code=204)
    raise HTTPException(status_code=404, detail="Movie not found")




@app.get("/")
def root():
    return {
        "message": "Hello from fastAPI"
    }
