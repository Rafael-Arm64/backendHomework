import pool from "../db.js";

export const findAll = async ({ director, year, sortBy }) => {
    let queryText = `SELECT id, title, director, release_year AS year FROM movies`;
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
    return result.rows;
};

export const findById = async (id) => {
    const result = await pool.query(`
        SELECT id, title, director, release_year AS year
        FROM movies WHERE id = $1
    `, [id]);
    return result.rows[0] || null;
};

export const create = async ({ title, director, year }) => {
    const result = await pool.query(`
        INSERT INTO movies (title, director, release_year)
        VALUES ($1, $2, $3)
        RETURNING id, title, director, release_year AS year
    `, [title, director, year]);
    return result.rows[0];
};

export const replace = async (id, { title, director, year }) => {
    const result = await pool.query(`
        UPDATE movies SET title = $1, director = $2, release_year = $3
        WHERE id = $4
        RETURNING id, title, director, release_year AS year
    `, [title, director, year, id]);
    return result.rows[0] || null;
};

export const update = async (id, updates) => {
    const allowedFields = { title: "title", director: "director", year: "release_year" };
    const setClauses = [];
    const queryParams = [];

    for (const [key, value] of Object.entries(updates)) {
        if (allowedFields[key] !== undefined) {
            queryParams.push(value);
            setClauses.push(`${allowedFields[key]} = $${queryParams.length}`);
        }
    }
    queryParams.push(id);

    const queryText = `
        UPDATE movies SET ${setClauses.join(", ")}
        WHERE id = $${queryParams.length}
        RETURNING id, title, director, release_year AS year
    `;
    const result = await pool.query(queryText, queryParams);
    return result.rows[0] || null;
};

export const remove = async (id) => {
    const result = await pool.query(`DELETE FROM movies WHERE id = $1 RETURNING id`, [id]);
    return result.rows[0] || null;
};