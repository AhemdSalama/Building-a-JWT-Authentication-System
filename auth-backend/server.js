const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");

// include dotenv
dotenv.config();

// Models
const User = require("./models/User");

// Intialize the app
const app = express();
const PORT = 3000;

// Middlewares
app.use(express.json());
app.use(cors());

// DB connection
mongoose
	.connect(process.env.MONGODB_URL)
	.then(() => {
		console.log("connected to mongodb");
	})
	.catch((err) => {
		console.error(`Connection Error: ${err}`);
	});

app.listen(PORT, () => {
	console.log(`Listening on port ${PORT}`);
});

// Routes
// SignUp
app.post("/api/signup", async (req, res) => {
	try {
		// get the inputs email, password from body
		const { email, password } = req.body;
		// check if exist
		const existingUser = await User.findOne({ email });

		if (existingUser)
			return res.status(500).json({ message: "Email already in use" });

		// encrypt the user and save it
		const hashedPassword = await bcrypt.hash(password, 10);
		const newUser = new User({ email, password: hashedPassword });

		await newUser.save();
		res.status(201).json({ message: "User registered succesfully" });
	} catch (error) {
		console.error("Error during signup", error);
		res.status(500).json({ message: "Error during signup" });
	}
});

// Sign in
app.post("/api/signin", async (req, res) => {
	try {
		// get the inputs email, password from body
		const { email, password } = req.body;

		const user = await User.findOne({ email });
		if (!user) {
			return res.status(404).json({ message: "Invalid email or password" });
		}

		isMatch = await bcrypt.compare(password, user.password);

		if (!isMatch) {
			return res.status(400).json({ message: "Invalid email or password" });
		}

		const token = jwt.sign(
			{
				userId: user.id,
				email: user.email,
			},
			process.env.JWT_SECRET,
			{
				expiresIn: "1h",
			},
		);
		res.json({ token, user: { email: user.email } });
	} catch (error) {
		console.error("Error during signup", error);
		res.status(500).json({ message: "Error during signup" });
	}
});

function authenticateToken(req, res, next) {
	const authHeader = req.headers["authorization"];
	const token = authHeader && authHeader.split(" ")[1];
	if (!token) {
		return res
			.status(401)
			.json({ message: "no token provided, authorization denied" });
	}
	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		req.user = decoded;
		next();
	} catch (error) {
		return res.status(403).json({ message: "Invalid or expired token" });
	}
}

app.get("/api/profile", authenticateToken, async (req, res) => {
	try {
		const userId = req.user.userId;
		const user = await User.findById(userId).select("-password");
		if (!user) {
			return res.status(404).json({ message: "User not found!" });
		}
		res.json({ user });
	} catch (error) {
		console.log("Error fetching profile", error);
		res.status(500).json({ message: "Server Error" });
	}
});
