const prisma = require("../db");

class CommentController {
    async getAll(req, res) {
        try {
            const comments = await prisma.comment.findMany({
                include: {
                    user: true
                }
            });
            
            return res.status(200).json({
                message: "Successfully obtained comments",
                data: {
                    comments
                }
            });
        } catch (error) {
            return res.status(500).json({
                message: "Failed to retrieve comments",
                error: error.message
            });
        }
    }
}

module.exports = new CommentController();