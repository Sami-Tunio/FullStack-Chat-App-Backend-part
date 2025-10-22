const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db.js");
const dotenv = require("dotenv");
const bodyParser = require("body-parser");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const jwt = require("jsonwebtoken");

// routes imports
const userRoutes = require("./routes/userRoutes.js");

// dotenv config
dotenv.config();

// database connection
connectDB();

// rest object
const app = express();

// middleware
app.use("/api/v1/user/files", express.static("files"));
app.use(express.json());
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(passport.initialize());

// routes
app.use("/api/v1/user", userRoutes);

// port
const PORT = process.env.PORT || 3001;

// listen
app.listen(PORT, () => {
  console.log(`App listening on port ${process.env.PORT}`);
});
