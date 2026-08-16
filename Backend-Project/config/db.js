const mysql = require("mysql2");
const dotenv = require("dotenv");

dotenv.config();

const db=mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
})
db.connect((err) => {
    if (err) {
        console.log("Erreur de connexion MySQL :", err);
    } else {
        console.log("Connexion MySQL réussie ✅");
        console.log("DB state:", db.state);
    }
});
module.exports = db;