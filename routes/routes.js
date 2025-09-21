const express = require("express");
const router = express.Router();
const validatePost = require("../middlewares/validatePost");
const UserController = require("../controllers/userController");
router.get("/", (req, res) => {
	return res.send("hola");
});
router.post("/posts", validatePost, (req, res) =>
	UserController.getAll(req, res),
);

module.exports = router;
