const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");

const logger = require("./middlewares/logger");
const apiRoutes = require("./routes/index");
const app = express();

dotenv.config();
const port = process.env.PORT || 3000;
// Middleware to parse JSON bodies (for application/json)
app.use(express.json());
app.use(morgan("dev")); // Logs tipo: GET /ruta 200 10ms
// Middleware to parse URL-encoded bodies (for application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));
app.use(logger);

app.use("/api", apiRoutes);
app.listen(port, () => {
	console.log("Running");
});
