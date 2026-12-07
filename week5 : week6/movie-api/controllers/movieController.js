import * as Movie from "../models/movieModel.js";


// GET All Movies
export const getMovies = async (req, res, next) => {
    try {
        const movies = await Movie.findAll(req.query);
        res.json(movies);
    } catch (error) { next(error); }
};


// Get Single Movie Endpoint
export const getMovieById = async (req, res, next) => {
    try {
        const movie = await Movie.findById(res.locals.movieId);
        if (!movie) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.json(movie);
    } catch (error) { next(error); }
};


// Create A New Movie
export const addMovie = async (req, res, next) => {    
    try {
        const movie = await Movie.create(req.body);
        res.status(201).json(movie);
    } catch (error) { next(error); }
};


// Replace Movie (PUT)
export const replaceMovie = async (req, res, next) => {
    try {
        const movie = await Movie.replace(res.locals.movieId, req.body);
        if (!movie) {
            return res.status(404).json({ error: 'Movie not found' });
        }
        res.json(movie);
    } catch (error) { next(error); }
};


// Patch Movie
export const updateMovie = async (req, res, next) => {
    try {
        const movie = await Movie.update(res.locals.movieId, req.body);
        if (!movie) {
            return res.status(404).json({ error: 'Movies not found' });
        }
        res.json(movie);
    } catch (error) { next(error); }
};


// Delete Movie 
export const deleteMovie = async (req, res, next) => {
    try {
        const movie = await Movie.remove(res.locals.movieId);
        if (!movie) {
            return res.status(404).json({ error: 'Movies not found' });
        }
        res.status(204).send();
    } catch (error) { next(error); }
};