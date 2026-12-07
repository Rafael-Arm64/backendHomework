import "dotenv/config";
import express from "express";
import morgan from "morgan";
import pool from "./db.js";
import movieRouter from "./routes/movies.js";
import authRoutes from "./routes/auth.js";

const app = express();

app.use(morgan("dev"));
app.use(express.json());


app.get("/health/database", async (req, res, next) => {
    try {
        const result = await pool.query("SELECT NOW() AS database_time");
        res.json({ status: "ok", databaseTime: result.rows[0].database_time });
    } catch (error) { next(error); }
});


// Register The Movie Router
app.use("/movies", movieRouter);


// user registration
app.use("/auth", authRoutes);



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