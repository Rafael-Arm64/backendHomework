
const express = require("express");

const app = express();

const morgan = require("morgan");

app.use(morgan("dev"));

// Use json parsing middleware
app.use(express.json());


// Local in-memoery data in our backend (does not persist)
let movies = [
    {
        id: 1,
        title: "Inception",
        year: 2010,
        genre: "Sci-fi"
    },

    {
        id: 2,   
        title: "The Matrix",
        year: 1999,
        genre: "Sci-fi"
    },

    {
        id: 3,  
        title: "Parasite",
        year: 2019,
        genre: "Thriller"
    }
];

// This function is used in POST, PATCH and PUT so the object might be partial (in PATCH)
function validateMovie( body, options = {}) {
    const { partial = false } = options;
    const errors = [];
    const maxYear = new Date().getFullYear() +5 ;

    if (!partial && body.title === undefined){
        errors.push('title is required');}

    if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim().length === 0)) {
        errors.push("title must be a non-empty string");
    }

    if (!partial && body.year === undefined) {
        errors.push("year is required");
    }

    if (body.year !== undefined && (!Number.isInteger(body.year) || body.year < 1888 || body.year > maxYear)) {
        errors.push("Year must be a valid integer");
    }

    if (!partial && body.genre === undefined) {
        errors.push("genre is required");
    }

    if (body.genre !== undefined && (typeof body.genre !== "string" || body.genre.trim().length === 0)) {
        errors.push("Genre must be a non-empty string");
    }

    return errors;
}

// The first rest endpoint just sending a message back to the client
app.get("/movies", (req, res) => {
    const { minYear, genre, sortBy } = req.query;

    if (sortBy && sortBy !== "year" && sortBy !== "title") {
        return res.status(400).json({
            error: "Invalid sort value. Must be 'year' or 'title'."
        });

    }
    // Filter the movies
    const filteredMovies = movies.filter (m => {
        if (minYear && m.year < parseInt(minYear)) {
            return false;
        }

        if (genre && m.genre.toLowerCase() !== genre.toLowerCase()) {
            return false;
        }

        return true;
    });

    // creathe a copy of the array so we dont perma change original data
    let finalMovies = [...filteredMovies];

    if (sortBy === "year") {
        finalMovies.sort((a, b) => a.year - b.year);
    } else if ( sortBy === "title") {
        finalMovies.sort((a, b) => a.title.localeCompare(b.title));
    }

    res.json(finalMovies)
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
    const { title, year, genre}= req.body;

    errors = validateMovie( req.body, { partial: false });
    if (errors.length > 0) {
        return res.status(400).json(errors); }

    // We just check that the fiels aexist. We don't validate the data
    // Validation "by hand coding" or with some common library, e.g. JOI
    if (!title || !genre || !year){
        return res.status(400).json({error: "title, year and genre are required"})
    }
    // Step 1: Let's do inline validation
    // rules: Title must be string, genre must be a string and not exceed 30 characters, Year must be between 1900-2030
    // Step 2: We move tge validation function for easier maintanining
    if (typeof title !== "string" || title.trim() === "") {
        res.status(400).json({error: {code: "VALIDATION_ERROR", message: "Title must be non-empty string "}})
    }


        const newId = movies.length + 1;
        const newMovie = {
            id: newId,
            title,
            year,
            genre
    };

    movies.push(newMovie);

    res.status(201).json(newMovie); // 201 = created + respond with the movie JSON
})

// Put to full replacement of a movie
app.put('/movies/:id', (req, res) => {
    const id = Number(req.params.id);
    const index = movies.findIndex( m => m.id === id );

    errors = validateMovie( req.body, { partial: false });
    if (errors.length > 0) {
        return res.status(400).json(errors); }

    if( index === -1 ){ // not found
        return res.status(404).json({
            code: 'MOVIE_NOT_FOUND', message: "Movie not found"
        })

    }
    // Movie was found so lets update it with modern javascript
    
    //step 1: Validate the new data (That's our next step which will be done by libraries like JOI in the end)
    // const validationErrors = validateMovie( req.body, false ); // TO DO LATER

    // if no errors, lets put the new movie data 
    movies[index] = { id, ...req.body }; //Let's replace all data but Id (which remains)
    res.json(movies[index]); // The defualt status code OK

});

// common patch here (patching is partail data change)
app.patch('/movies/:id', (req, res) => {
    // find movies by id 
    const id = Number(req.params.id);
    const movie = movies.find(m => m.id === id);

    errors = validateMovie( req.body, { partial: true });
    if (errors.length > 0) {
        return res.status(400).json(errors); }

    if (!movie) {
        return res.status(404).json({error: 'Movie not found'});
    }

    const { title, year, genre } = req.body;
    if (title !== undefined) movie.title = title;
    if (year !== undefined) movie.year = year;
    if (genre !== undefined) movie.genre = genre;


    res.json(movie);
})

// simple delete 
app.delete('/movies/:id', (req, res) => {
    const id = Number(req.params.id);
    const index = movies.findIndex(m => m.id === id);

    if (index === -1) {
        return res.status(404).json({error: 'Movie not found'});
    }

    movies.splice(index, 1);
    res.status(204).send();
});

app.use((req, res) => {
    res.status(404).json({
        error: {
            code: "ROUTE_NOT_FOUND",
            message: "The requested route does not exist"
        }
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected server error occurred"
        }
    });
});




const PORT = 3000;
app.listen(PORT, () => {
    console.log(`server running at http://localhost:${PORT}`);
});
