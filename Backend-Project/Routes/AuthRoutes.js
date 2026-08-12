const express=require("express")
const router=express.Router()
console.log("AuthRoutes chargé");
const {register}=require("../Controllers/AuthController")
const {login}=require("../Controllers/AuthController")
router.post("/register",register);
router.post("/login",login)

module.exports=router;