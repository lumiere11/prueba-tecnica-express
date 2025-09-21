const { z } = require("zod");

// Definir el esquema de validación
const postSchema = z.object({
	name: z
		.string({
			required_error: "Name is required",
			invalid_type_error: "Name must be a string",
		})
		.min(1, "Name cannot be empty")
		.max(10, "Name must be 10 characters or less"),
});

// Middleware de validación
const validatePost = (req, res, next) => {
	try {
		// Validar el body de la request
		postSchema.parse(req.body);
		next(); // Si pasa la validación, continuar
	} catch (error) {
		// Si falla la validación, devolver error 400
		return res.status(400).json({
			error: "Validation failed",
			details: error.issues,
		});
	}
};

module.exports = validatePost;
