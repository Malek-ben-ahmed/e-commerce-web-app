const express=require("express")
const upload = require("../uploads/uploadMiddleware");
const router=express.Router();
console.log("ProductRoutes chargé");
const { getAllProducts } = require("../Controllers/ProductController");
const {getProductById}=require("../Controllers/ProductController");
const { createProduct }=require("../Controllers/ProductController");
const { getProductByCategory } = require("../Controllers/ProductController");


router.get("/getProducts", getAllProducts);
router.get("/getProductById/:id", getProductById);
router.get("/getProductByCategory/:category", getProductByCategory);
router.post("/addProduct", upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "additionalImages", maxCount: 4 },
  ]),createProduct);
module.exports=router;