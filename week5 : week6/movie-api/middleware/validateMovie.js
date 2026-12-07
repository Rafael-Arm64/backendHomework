export const validateMovie = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, { abortEarly: false });

        if (error) {
            const errorMessages = error.details.map(detail => detail.nessage);
            return res.status(400).json(errorMessages);
        }

        req.body = value;

        next();
    }
}