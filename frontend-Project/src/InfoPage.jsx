import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import logo from "./assets/logo_image.jpg";
import "./InfoPage.css";
import axios from "axios";

const navLinks = ["Nouveautés", "Robes", "Tops", "Pantalons", "Accessoires"];

// ------------------------------------------------------------------
// Table de correspondance nom de couleur (stocké en base, en français)
// → code hexadécimal (nécessaire pour l'affichage CSS, qui ne comprend
// pas "Noir" mais comprend "#1a1a1a"). Complète cette liste au fur et
// à mesure que tu ajoutes de nouvelles couleurs dans AddProduct.
// ------------------------------------------------------------------
const COLOR_NAME_TO_HEX = {
  Beige: "#d9c2a6",
  Rose: "#cf9a8f",
  Terracotta: "#a85c2e",
  Noir: "#1a1a1a",
  "Bleu Marine": "#2f3548",
};

export default function InfoPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedThumbnail, setSelectedThumbnail] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [Products, setProducts] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  const getProducts = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/products/getProductById/${id}`);
      setProducts(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  if (!Products) {
    return (
      <div className="info-page info-page--not-found">
        <p>Produit introuvable.</p>
        <button className="btn-link" onClick={() => navigate("/")}>
          Retour à la boutique
        </button>
      </div>
    );
  }

  const images = Products.ProductImages ? JSON.parse(Products.ProductImages) : [];
  const colors = Products.ProductColors ? JSON.parse(Products.ProductColors) : [];
  const sizes = Products.ProductSizes ? JSON.parse(Products.ProductSizes) : [];

  // currentColor est directement une string (ex: "Noir"), pas un objet.
  const currentColor = colors[selectedColorIndex];

  const decreaseQty = () => setQuantity((q) => Math.max(1, q - 1));
  const increaseQty = () => setQuantity((q) => q + 1);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);

    console.log("Ajout au panier :", {
      ProductsId: Products.ProductID, // ⚠️ adapte au vrai nom de ta clé primaire si différent
      color: currentColor,            // string directe, pas .name
      size: selectedSize,
      quantity,
    });

    setCartCount((c) => c + quantity);
  };

  return (
    <div className="info-page">
      {/* ---------- HEADER ---------- */}
      <header className="header">
        <div className="header__top">
          <div className="header__spacer" />
          <div className="brand">
            <img src={logo} alt="Logo" className="brand__logo" width="100" height="30" />
          </div>

          <div className="header__actions">
            <button className="btn btn--outline" onClick={() => navigate("/inscription")}>
              S'inscrire
            </button>
            <button className="btn btn--filled" onClick={() => navigate("/connexion")}>
              Se connecter
            </button>
            <button className="icon-btn" aria-label="Panier" onClick={() => navigate("/panier")}>
              <span className="icon-btn__badge">{cartCount}</span>
              <ShoppingBag size={20} />
              <span className="icon-btn__label">Panier</span>
            </button>
          </div>
        </div>

        <nav className="nav">
          {navLinks.map((link) => (
            <a key={link} href={`#${link.toLowerCase()}`} className="nav__link">
              {link.toUpperCase()}
            </a>
          ))}
        </nav>
      </header>

      {/* ---------- GALERIE ---------- */}
      <div className="info-page__gallery">
        <div className="info-page__main-image-wrap">
          <img
            src={`http://localhost:3000${images[selectedThumbnail]}`}
            alt={`${Products.ProductName} - ${currentColor}`}
            className="info-page__main-image"
          />
        </div>

        <div className="info-page__thumbnails">
          {images.slice(1).map((thumb, i) => (
            <button
              key={i + 1}
              className={`info-page__thumbnail ${
                selectedThumbnail === i + 1 ? "info-page__thumbnail--active" : ""
              }`}
              onClick={() => setSelectedThumbnail(i + 1)}
            >
              <img src={`http://localhost:3000${thumb}`} alt={`Vue ${i + 2}`} />
            </button>
          ))}
        </div>
      </div>

      {/* ---------- INFOS PRODUIT ---------- */}
      <div className="info-page__details">
        <h1 className="info-page__name">{Products.ProductName}</h1>
        <p className="info-page__price">
          €{Number(Products.ProductPrice).toFixed(2).replace(".", ",")}
        </p>

        {Products.ProductDescription && (
          <p className="info-page__description">{Products.ProductDescription}</p>
        )}

        {/* ----- Couleurs ----- */}
        <div className="info-page__section">
          <h3 className="info-page__label">Choix de Couleur</h3>
          <div className="info-page__colors">
            {colors.map((colorName, i) => (
              <button
                key={colorName}
                className={`color-swatch-lg ${
                  i === selectedColorIndex ? "color-swatch-lg--active" : ""
                }`}
                style={{ backgroundColor: COLOR_NAME_TO_HEX[colorName] || "#ccc" }}
                onClick={() => setSelectedColorIndex(i)}
                aria-label={colorName}
                title={colorName}
              />
            ))}
          </div>
        </div>

        {/* ----- Tailles ----- */}
        <div className="info-page__section">
          <div className="info-page__section-header">
            <h3 className="info-page__label">Choix de Taille</h3>
            <a href="#taille-guide" className="info-page__size-guide">
              Taille Guide
            </a>
          </div>
          <div className="info-page__sizes">
            {sizes.map((size) => (
              <button
                key={size}
                className={`size-btn size-btn--lg ${
                  selectedSize === size ? "size-btn--active" : ""
                }`}
                onClick={() => {
                  setSelectedSize(size);
                  setSizeError(false);
                }}
              >
                {size}
              </button>
            ))}
          </div>
          {sizeError && (
            <span className="info-page__size-error">
              Merci de sélectionner une taille
            </span>
          )}
        </div>

        {/* ----- Quantité ----- */}
        <div className="info-page__section">
          <h3 className="info-page__label">Quantité</h3>
          <div className="quantity-selector">
            <button
              className="quantity-selector__btn"
              onClick={decreaseQty}
              aria-label="Diminuer la quantité"
            >
              <Minus size={16} />
            </button>
            <span className="quantity-selector__value">{quantity}</span>
            <button
              className="quantity-selector__btn"
              onClick={increaseQty}
              aria-label="Augmenter la quantité"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* ----- Actions ----- */}
        <button className="btn btn--filled btn--full" onClick={handleAddToCart}>
          Ajouter au panier
        </button>
        <button
          className="btn btn--outline btn--full info-page__view-cart"
          onClick={() => navigate("/panier")}
        >
          <ShoppingBag size={16} />
          Voir panier
        </button>
      </div>
    </div>
  );
}