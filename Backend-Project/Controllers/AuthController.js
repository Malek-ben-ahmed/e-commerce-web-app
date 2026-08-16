const db=require("../config/db")
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const register=(req,res)=>{
    console.log("Register controller appelé");
    console.log("BODY :", req.body);
    const {fullName,email,phone,birthDate,password}=req.body
    console.log("Données récupérées");
    const hashedPassword = bcrypt.hashSync(password, 10);
    console.log("Mot de passe hashé");
    const query="INSERT INTO clients (ClientName, ClientEmail, ClientPhone, ClientDateofbirth, ClientPwd) VALUES (?, ?, ?, ?, ?)";

    db.query(query,[fullName,email,phone,birthDate,hashedPassword],(err,result)=>{
        if (err) {
    console.log("Erreur SQL :", err);

    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            message: "Cet email est déjà utilisé"
        });
    }

    return res.status(500).json({
        message: "Erreur lors de la création du compte"
    });
}
        console.log(result);
        res.status(201).json({
            message:"Client Created "
        })
    })
}
const login=(req,res)=>{
    console.log("BODY :", req.body);
    const {email,password}=req.body
    console.log("Données récupérées");
    const query="SELECT * FROM clients WHERE ClientEmail=?"
    db.query(query,[email],(err,results)=>{
if (err) {
            console.log("err",err)
            return res.status(500).json({
                message: "Erreur serveur"
            });
        }

        if (results.length === 0) {
            console.log("err",err)
            return res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }

        const user = results[0];
        console.log("Utilisateur trouvé :", user);
        console.log("Password reçu :", password);
        console.log("Hash DB :", user.ClientPwd);
        const isMatch = bcrypt.compareSync(password, user.ClientPwd);

        if (!isMatch) {
            console.log("err",err)
            return res.status(401).json({
                message: "Mot de passe incorrect"
            });
        }
        const token = jwt.sign(
            {
                id: user.idUser,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
          );

        res.status(200).json({
            message: "Connexion réussie",
            user: {
                token,
                id: user.idUser,
                username: user.username,
                email: user.email
            }
        });

    });
}
module.exports = {
    register,login
};