import Joi from 'joi';

const maxYear = new Date().getFullYear() + 5;

// Schema for POST and PUT
export const movieCreateSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required(),
        
    director: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required(),
        
    year: Joi.number()
        .integer()
        .min(1888)
        .max(maxYear)
        .required()
}).unknown(false);

// Schema for PATCH 
export const movieUpdateSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(1)
        .max(255),
        
    director: Joi.string()
        .trim()
        .min(1)
        .max(255),
        
    year: Joi.number()
        .integer()
        .min(1888)
        .max(maxYear)
})
.min(1) // Rejects an empty object
.unknown(false);