const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const authRoutes = require("./routers/auth");

const app = express();
app.use(express.json());

// Kết nối MongoDB
mongoose.connect("mongodb://localhost:27017/authdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});


// Middleware cho session
app.use(
  session({
    name: "sid",
    secret: "supersecret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: "mongodb://localhost:27017/authdb",
      collectionName: "sessions",
    }),
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 1000 * 60 * 60, // 1 giờ
    },
  })
);

// Routes
app.use("/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("RESTful API with Session Ready!");
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
