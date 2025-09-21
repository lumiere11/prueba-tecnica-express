const prisma = require("../db");

class PostController{
    async getAll(req, res){
        const posts = await prisma.post.findMany({
            where: {
                id: {
                    gte: 3
                }
            },
            include: {
                categories: true
            }
        });
        return res.status(200).json({
            message: "Successfully obtain",
            data: {
                posts
            }
        })
    }
}

module.exports = new PostController();