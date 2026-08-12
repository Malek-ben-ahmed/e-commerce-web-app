const db=require("../config/db")

const getAllProducts=(req,res)=>{
    const query="SELECT * FROM products";
    db.query(query,(err,results)=>{
        if (err) {
            return res.status(500).json({
                message: "Erreur serveur",
                error: err
            });
        }
        console.log(results);
        res.status(200).json(results);
    })
}
const getProductByCategory=(req,res)=>{
    const { category } = req.params; 
    const query="SELECT * FROM products WHERE categoryProduct=?"
    db.query(query,[category],(err,results)=>{
        if (err) {
            return res.status(500).json({
                message: "Erreur serveur",
                error: err
            });
        }
        res.status(200).json(results);
    })
}
const getProductById=(req,res)=>{
    const { id } = req.params; 
    const query="SELECT * FROM products WHERE idProducts=?"
    db.query(query,[id],(err,results)=>{
        if (err) {
            return res.status(500).json({
                message: "Erreur serveur",
                error: err
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Produit introuvable"
            });
        }

        res.status(200).json(results[0]);
    })
}
const createProduct = (req, res) => {
  try {
    const { category, name, description, price, sizes, colors, stock } = req.body;
 
    // sizes/colors arrivent en JSON string depuis le frontend
    // (FormData ne supporte pas nativement les tableaux imbriqués).
    const parsedSizes = sizes ? JSON.parse(sizes) : [];
    const parsedColors = colors ? JSON.parse(colors) : [];
 
    const mainImagePath = req.files?.mainImage?.[0]
      ? `/uploads/${req.files.mainImage[0].filename}`
      : null;
 
    const additionalImagePaths = (req.files?.additionalImages || []).map(
      (file) => `/uploads/${file.filename}`
    );
 
    if (!mainImagePath) {
      return res.status(400).json({ message: "Image principale requise" });
    }
 
    // Un seul tableau, image principale TOUJOURS en position 0 —
    // cohérent avec la colonne ProductImages unique en base, et avec
    // la convention déjà utilisée côté frontend (formData.images[0]).
    const allImages = [mainImagePath, ...additionalImagePaths];
 
    // 8 colonnes, 8 placeholders, 8 valeurs — comptés et vérifiés.
    const query = `
      INSERT INTO Products
        (categoryProduct, ProductName, ProductDescription, ProductPrice, ProductSizes, ProductColors, ProductImages, ProductQty)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
 
    db.query(
      query,
      [
        category,
        name,
        description,
        price,
        JSON.stringify(parsedSizes),
        JSON.stringify(parsedColors),
        JSON.stringify(allImages),
        stock,
      ],
      (err, result) => {
        if (err) {
          console.error("Erreur SQL createProduct :", err);
          return res.status(500).json({
            message: "Erreur lors de la création du produit",
            error: err,
          });
        }
        res.status(201).json({
          message: "Produit créé",
          productId: result.insertId,
          images: allImages,
        });
      }
    );
  } catch (error) {
    console.error("Erreur inattendue dans createProduct :", error);
    res.status(500).json({
      message: "Erreur inattendue",
      error: error.message,
    });
  }
};
module.exports={
    createProduct,getAllProducts,getProductById,getProductByCategory
};