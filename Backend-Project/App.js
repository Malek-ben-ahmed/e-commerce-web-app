const express=require("express");
const cors=require("cors");
const path = require("path");
const app=express();
app.get("/", (req, res) => {
    res.send("API is running");
});
const ProductRoutes=require("./Routes/ProductRoutes");
const ClientRoutes=require("./Routes/AuthRoutes");


app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.json());
app.use("/products", ProductRoutes);
app.use("/auth",ClientRoutes);

module.exports = app;