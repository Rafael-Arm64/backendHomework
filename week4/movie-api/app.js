require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const pool = require("./db");

const app = express();

app.use(morgan("dev"));
app.use(express.json());

function validateMovie(body, options = {}) {
    const { partial = false } = options;
    const errors = [];
    const maxYear = new Date().getFullYear() + 5;

    if (!partial && body.title === undefined) { errors.push('title is required'); }
    if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim().length === 0)) { errors.push("title must be a non-empty string"); }
    if (!partial && body.year === undefined) { errors.push("year is required"); }
    if (body.year !== undefined && (!Number.isInteger(body.year) || body.year < 1888 || body.year > maxYear)) { errors.push("Year must be a valid integer"); }
    if (!partial && body.director === undefined) { errors.push("director is required"); }
    if (body.director !== undefined && (typeof body.director !== "string" || body.director.trim().length === 0)) { errors.push("Director must be a non-empty string"); }

    return errors;
}

app.get("/health/database", async (req, res, next) => {
    try {
        const result = await pool.query("SELECT NOW() AS database_time");
        res.json({ status: "ok", databaseTime: result.rows[0].database_time });
    } catch (error) { next(error); }
});

// GET All Movies (SQL Version)
app.get("/movies", async (req, res, next) => {
    const { director, year, sortBy } = req.query;

    try {
        let queryText = `
            SELECT id, title, director, release_year AS year
            FROM movies
        `;
        const queryParams = [];
        const whereClauses = [];

        if (director) {
            queryParams.push(`%${director}%`);
            whereClauses.push(`director ILIKE $${queryParams.length}`);
        }

        if (year) {
            queryParams.push(parseInt(year));
            whereClauses.push(`release_year = $${queryParams.length}`);
        }

        if (whereClauses.length > 0) {
            queryText += ` WHERE ` + whereClauses.join(" AND ");
        }

        const allowedSortColumns = { "id": "id", "year": "release_year", "title": "title" };
        const sortColumn = allowedSortColumns[sortBy] || "id";
        queryText += ` ORDER BY ${sortColumn}`;

        const result = await pool.query(queryText, queryParams);
        res.json(result.rows);
    } catch (error) { next(error); }
});

// Get single movie endpoint
app.get(`/movies/:id`, async (req, res, next) => {
    const movieId = parseInt(req.params.id);

    if (isNaN(movieId)) {
        return res.status(400).json({ error: "invalid movie ID. Must be an integer." });
    }

    try {
        const result = await pool.query(`
            SELECT id, title, director, release_year AS year
            FROM movies
            WHERE id = $1
            `,[movieId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Movie not found" });        
        }
               
        res.json(result.rows[0]);
    } 
    catch (error) {
        next(error);
    }
});

// Create a new movie
app.post("/movies", async (req, res, next) => {
    const { title, director, year } = req.body;

    const errors = validateMovie(req.body, { partial: false });
    if (errors.length > 0)
         { return res.status(400).json(errors); }
    
    try {
        const result = await pool.query(`
            INSERT INTO movies (title, director, release_year)
            VALUES ($1, $2, $3)
            RETURNING id, title, director, release_year AS year
            `, [title, director, year]);

            res.status(201).json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

// Put to full replacement of a movie
app.put('/movies/:id', async (req, res, next) => {
    const id = Number(req.params.id);
    const { title, director, year } = req.body;

    const errors = validateMovie(req.body, { partial: false });
    if (errors.length > 0)
        { return res.status(400).json(errors); }

    try {
        const result = await pool.query(`
            UPDATE movies
            SET title = $1, director = $2, release_year = $3
            WHERE id = $4
            RETURNING id, title, director, release_year AS year
            `, [title, director, year, id]);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Movie not found'});
            }

            res.json(result.rows[0]);
    } catch (error) {
        next(error)
    }
});

// Common patch here
app.patch('/movies/:id', async (req, res, next) => {
    const id = Number(req.params.id);

    const errors = validateMovie(req.body, { partial: true });
    if (errors.length > 0)
         { return res.status(400).json(errors); }

    if (Object.keys(req.body).length === 0) {
        return res.status(400).json({ error: "Empty request body" });
    }

    const allowedFields = {
        title: "title",
        director: "director",
        year: "release_year"
    };

    const setClauses = [];
    const queryParams = [];

    for (const [key, value] of Object.entries(req.body)) {
        if (allowedFields[key] !== undefined) {
            queryParams.push(value);
            setClauses.push(`${allowedFields[key]} = $${queryParams.length}`);
        }
    }

    queryParams.push(id);

    try {
        const queryText = `
            UPDATE movies
            SET ${setClauses.join(", ")}
            WHERE id = $${queryParams.length}
            RETURNING id, title, director, release_year AS year
        `;

        const result = await pool.query(queryText, queryParams);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Movies not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

// Simple delete 
app.delete('/movies/:id', async (req, res, next) => {
    const id = Number(req.params.id);

    try {
        const result = await pool.query(`
                DELETE FROM movies
                WHERE id = $1
                RETURNING id
            `, [id]);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Movies not found'});
            }

            res.status(204).send();
    } catch (error) {
        next(error);
    }
});

app.use((req, res) => {
    res.status(404).json({ error: { code: "ROUTE_NOT_FOUND", message: "The requested route does not exist" } });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected server error occurred" } });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`server running at http://localhost:${PORT}`);
});