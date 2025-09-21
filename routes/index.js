const express = require("express");

const router = express.Router();
const userRoutes = require("./routes");
const postsRouter = require("./postRoutes");
const commentRouter = require("./commentRoutes");

router.use("/users", userRoutes);
router.use("/posts", postsRouter);
router.use("/comments", commentRouter);
module.exports = router;
