import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ erro: "Unauthorized: Missin or invalid token format" });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ erro: "Unauthorized: Token missin" });
    }

    try {
        const secret = process.env.JWT_SECRET || "fallback secret key";
        const decoded = jwt.verify(token, secret);

        req.user = decoded;

        next();
    } catch (erro) {
        return res.status(401).json({ erro: "Unauthorized: Invalid or expired token" });
    }
};

export const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: "Forbidden: Insufficent permissions" });
        }

        next();
    };
};