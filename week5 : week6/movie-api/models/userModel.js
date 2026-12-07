import pool from "../db.js";

export const findByEmail = async (email) => {
    const result = await pool.query(`
        SELECT id, email, password_hash, role, created_at
        FROM users WHERE email = $1
    `, [email]);
    return result.rows[0] || null;
};

export const create = async ({ email, passwordHash, role = 'user' }) => {
    const result = await pool.query(`
        INSERT INTO users (email, password_hash, role)
        VALUES ($1, $2, $3)
        RETURNING id, email, role, created_at
    `, [email, passwordHash, role]);
    return result.rows[0];
};