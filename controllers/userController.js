const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../db");
posts = [];

class UserController {
	async getAll(req, res) {
		let hashed = await bcrypt.hash("hola", 10);
		const name = req.body.name;
		posts.push(name);
		const sign = await jwt.sign({ name }, "12345", { expiresIn: "1h" });
		const secret = process.env.KEY;
		const email = (Math.random() + 1).toString(36).substring(7);
		const user = await prisma.user.create({
			data: {
				name: "jorge",
				email: `${email}@posteo.ie`,
			},
		});
		const category = await prisma.category.create({
			data: {
				name: "patinetas",
			},
		});

		console.log(user);
		const post = await prisma.post.create({
			data: {
				name: (Math.random() + 1).toString(36).substring(7),
				content: (Math.random() + 1).toString(36).substring(7),
				user: {
					connect: { id: user.id },
				},
				categories: {
					create: [
						{
							name: (Math.random() + 1).toString(36).substring(7),
						},
						{
							name: (Math.random() + 1).toString(36).substring(7),
						},
					],
				},
			},

			include: { user: true },
		});
		const posted = await prisma.post.update({
			where: {
				id: post.id,
			},
			data: {
				categories: {
					connect: {
						id: category.id,
					},
				},
			},
			include: { categories: true },
		});
		const topThree = await prisma.user.findMany({
			where: {
				createdAt: {
					lte: Date().now(),
				},
			},
			take: 10,
			orderBy: {
				createdAt: "ASC",
			},
		});
		return res.send({
			status: "success",
			data: {
				hashed,
				name: "jorge",
				lastName: "tirado",
				secret,
				sign,
				post: post,
				posted,
			},
		});
	}
}
module.exports = new UserController();
