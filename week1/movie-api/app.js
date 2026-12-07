const express = require("express");

const app = express();

// Use json parsing middleware
app.use(express.json());

// Local in-memoery data in our backend (does not persist)
let movies = [
    {
        id: 1,
        title: "Inception",
        director: "Christopher Nolan",
        year: 2010
    },
    {
        id: 2,   
        title: "The Matrix",
        director: "The Wachowskis",
        year: 1999
    },
    {
        id: 3,  
        title: "Parasite",
        director: "Bong Joon-ho",
        year: 2019
    }
];

// The first rest endpoint just sending a message back to the client
app.get("/movies", (req, res) => {
    res.json(movies)
});

// Get all movies endpoint
app.get(`/movies/:id`, (req, res) => {
    const movieId = parseInt(req.params.id);

    const movie = movies.find(m => m.id === movieId);

    if (!movie) {
        return res.status(404).json({ error: "Movie not found" });
    }

    res.json(movie); // Status code by default = 200 = OK (we dont add this one ourselves)
});

// Create a new movie
app.post("/movies", (req, res) => {
    const { title, director, year }= req.body;

    // We just check that the fiels aexist. We don't validate the data
    // Validation "by hand coding" or with some common library, e.g. JOI
    if (!title || !director || !year){
        return res.status(400).json({error: "title, director and year are required"})
    }
        const newId = movies.length + 1;
        const newMovie = {
            id: newId,
            title,
            director,
            year
    };

    movies.push(newMovie);

    res.status(201).json(newMovie); // 201 = created + respond with the movie JSON
})


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`server running at http://localhost:${PORT}`);
});
