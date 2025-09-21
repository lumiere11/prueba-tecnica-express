const express = require("express");
const postController = require("../controllers/postController");
const postsRouter = express.Router();


postsRouter.get('/', (req, res) => postController.getAll(req, res))

module.exports = postsRouter