import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Home,
  Package,
  ClipboardList,
  LogOut,
  ImagePlus,
  ChevronDown,
  Plus,
} from "lucide-react";
import "./AddProduct.css";

const categories = ["Robes", "Chemise", "Pantalons", "Pulls","Maillot"];
const availableSizes = ["S", "M", "L", "XL"];
const availableColors = [
  { name: "Rose", hex: "#b98c85" },
  { name: "Blanc", hex: "#f7f2f1" },
  { name: "Terracotta", hex: "#a85c2e" },
  { name: "Noir", hex: "#0b0b0e" },
  { name: "Rouge Bordeaux", hex: "#822e2e" },
];

const MAX_DESCRIPTION_LENGTH = 1000;
const TOTAL_IMAGE_SLOTS = 5;
const MAIN_IMAGE_INDEX = 0;

export default function AddProduct() {
  const navigate = useNavigate();
  const imageInputRefs = useRef([]);

  const [formData, setFormData] = useState({
    category: "",
    name: "",
    description: "",
    price: "",  
    sizes: [],
    colors: [],
    images: Array(TOTAL_IMAGE_SLOTS).fill(null),
    stock: "",  
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const toggleSize = (size) => {
    setFormData((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const toggleColor = (colorName) => {
    setFormData((prev) => ({
      ...prev,
      colors: prev.colors.includes(colorName)
        ? prev.colors.filter((c) => c !== colorName)
        : [...prev.colors, colorName],
    }));
  };

  const handleImageChange = (index) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormData((prev) => {
      const nextImages = [...prev.images];
      nextImages[index] = { file, preview: URL.createObjectURL(file) };
      return { ...prev, images: nextImages };
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Nom requis";
    if (!formData.category) newErrors.category = "Catégorie requise";
    if (!formData.price || parseFloat(formData.price) <= 0)
      newErrors.price = "Prix invalide";
    if (formData.sizes.length === 0)
      newErrors.sizes = "Sélectionne au moins une taille";
    if (formData.colors.length === 0)
      newErrors.colors = "Sélectionne au moins une couleur";
    if (!formData.stock || parseInt(formData.stock, 10) < 0)
      newErrors.stock = "Quantité invalide";
    if (!formData.description.trim()) newErrors.description = "Description requise";
    if (!formData.images[MAIN_IMAGE_INDEX])
      newErrors.mainImage = "Image principale requise";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    // ------------------------------------------------------------
    // payload est un FormData NATIF du navigateur (multipart/form-data).
    // Chaque champ est ajouté UNE SEULE FOIS, en dehors de toute boucle
    // qui engloberait autre chose que ce qu'elle est censée traiter.
    // ------------------------------------------------------------
    const payload = new FormData();
    payload.append("category", formData.category);
    payload.append("name", formData.name);
    payload.append("description", formData.description);
    payload.append("price", formData.price);
    
    

    // Sérialisés en JSON string — le backend fera JSON.parse().
    payload.append("sizes", JSON.stringify(formData.sizes));
    payload.append("colors", JSON.stringify(formData.colors));

    // Image principale (index 0) — un seul append, un seul fichier,
    // cohérent avec maxCount: 1 côté Multer.
    if (formData.images[MAIN_IMAGE_INDEX]) {
      payload.append("mainImage", formData.images[MAIN_IMAGE_INDEX].file);
    }

    // Images supplémentaires (index 1 à 4) — même nom de champ répété,
    // Multer les regroupe automatiquement grâce à upload.fields(...).
    formData.images.slice(1).forEach((img) => {
      if (img) payload.append("additionalImages", img.file);
    });
     payload.append("stock", formData.stock);
    // Un seul appel réseau, après avoir fini de construire payload —
    // plus aucune boucle autour de ce bloc.
    try {
      const response = await axios.post(
        "http://localhost:3000/products/addProduct",
        payload,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      console.log("Produit créé :", response.data);
      navigate("/");
    } catch (error) {
      console.error("Erreur lors de la création du produit :", error);
      setErrors((prev) => ({
        ...prev,
        submit: "Erreur lors de l'enregistrement du produit",
      }));
    }
  };

  const handleCancel = () => {
    navigate("/admin/produits");
  };

  return (
    <div className="admin-layout">
      {/* ---------- SIDEBAR ---------- */}
      <aside className="sidebar">
        <div className="sidebar__brand">
          <h1 className="sidebar__brand-name">Élégânce</h1>
          <span className="sidebar__brand-tagline">Boutique</span>
        </div>

        <nav className="sidebar__nav">
          <a href="/admin/dashboard" className="sidebar__link">
            <Home size={18} />
            <span>Dashboard</span>
          </a>
          <a href="/admin/produits" className="sidebar__link sidebar__link--active">
            <Package size={18} />
            <span>Produits</span>
          </a>
          <a href="/admin/commandes" className="sidebar__link">
            <ClipboardList size={18} />
            <span>Commandes</span>
          </a>
          <a href="/deconnexion" className="sidebar__link">
            <LogOut size={18} />
            <span>Déconnexion</span>
          </a>
        </nav>

        <div className="sidebar__footer">
          <p>Élégance Boutique</p>
          <p>Tous droits réservés.</p>
        </div>
      </aside>

      {/* ---------- MAIN CONTENT ---------- */}
      <div className="admin-content">
        {/* ---------- TOP HEADER ---------- */}
        <header className="admin-header">
          <div>
            <h2 className="admin-header__title">Produits</h2>
            <div className="admin-header__breadcrumb">
              Accueil <span>›</span> Produits <span>›</span>{" "}
              <strong>Ajouter un produit</strong>
            </div>
          </div>

          <div className="admin-header__user">
            <div className="admin-header__avatar">A</div>
            <span>Admin</span>
            <ChevronDown size={16} />
          </div>
        </header>

        {/* ---------- FORM CARD ---------- */}
        <div className="product-form-card">
          <h3 className="product-form-card__title">Ajouter un nouveau produit</h3>

          <div className="product-form">
            {/* ----- Colonne gauche : champs ----- */}
            <div className="product-form__fields">
              <div className="form-row">
                <div className="field">
                  <label className="field__label">
                    Nom du produit <span className="field__required">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Robe Fleurie Midi"
                    value={formData.name}
                    onChange={handleChange("name")}
                    className={`field__input ${errors.name ? "field__input--error" : ""}`}
                  />
                  {errors.name && <span className="field__error">{errors.name}</span>}
                </div>

                <div className="field">
                  <label className="field__label">
                    Catégorie <span className="field__required">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={handleChange("category")}
                    className={`field__select ${errors.category ? "field__input--error" : ""}`}
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <span className="field__error">{errors.category}</span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label className="field__label">
                    Prix (DT) <span className="field__required">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Ex: 65,00"
                    value={formData.price}
                    onChange={handleChange("price")}
                    className={`field__input ${errors.price ? "field__input--error" : ""}`}
                  />
                  {errors.price && <span className="field__error">{errors.price}</span>}
                </div>

                <div className="field">
                  <label className="field__label">
                    Taille disponible <span className="field__required">*</span>
                  </label>
                  <div className="size-checkboxes">
                    {availableSizes.map((size) => (
                      <label key={size} className="size-checkbox">
                        <input
                          type="checkbox"
                          checked={formData.sizes.includes(size)}
                          onChange={() => toggleSize(size)}
                        />
                        <span>{size}</span>
                      </label>
                    ))}
                  </div>
                  {errors.sizes && <span className="field__error">{errors.sizes}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label className="field__label">
                    Couleurs disponibles <span className="field__required">*</span>
                  </label>
                  <div className="color-picker">
                    {availableColors.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        className={`color-picker__swatch ${
                          formData.colors.includes(color.name)
                            ? "color-picker__swatch--active"
                            : ""
                        }`}
                        style={{ backgroundColor: color.hex }}
                        onClick={() => toggleColor(color.name)}
                        aria-label={color.name}
                        title={color.name}
                      />
                    ))}
                    <button
                      type="button"
                      className="color-picker__add"
                      aria-label="Ajouter une couleur personnalisée"
                      title="Ajouter une couleur"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  {errors.colors && <span className="field__error">{errors.colors}</span>}
                </div>

                <div className="field">
                  <label className="field__label">
                    Quantité en stock <span className="field__required">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Ex: 25"
                    value={formData.stock}
                    onChange={handleChange("stock")}
                    className={`field__input ${errors.stock ? "field__input--error" : ""}`}
                  />
                  {errors.stock && <span className="field__error">{errors.stock}</span>}
                </div>
              </div>

              <div className="field">
                <label className="field__label">
                  Description <span className="field__required">*</span>
                </label>
                <textarea
                  placeholder="Décrivez votre produit, matière, coupe, détails..."
                  value={formData.description}
                  maxLength={MAX_DESCRIPTION_LENGTH}
                  onChange={handleChange("description")}
                  className={`field__textarea ${
                    errors.description ? "field__input--error" : ""
                  }`}
                  rows={6}
                />
                <div className="field__char-count">
                  {formData.description.length}/{MAX_DESCRIPTION_LENGTH}
                </div>
                {errors.description && (
                  <span className="field__error">{errors.description}</span>
                )}
              </div>
            </div>

            {/* ----- Colonne droite : images ----- */}
            <div className="product-form__images">
              <h4 className="images-panel__title">Images du produit</h4>

              <div className="images-panel__hint">
                Ajoutez des images claires de votre produit. Format recommandé : JPG, PNG.
                Taille max : 2 Mo.
              </div>

              <input
                type="file"
                accept="image/jpeg,image/png"
                ref={(el) => (imageInputRefs.current[MAIN_IMAGE_INDEX] = el)}
                onChange={handleImageChange(MAIN_IMAGE_INDEX)}
                className="images-panel__file-input"
              />
              <button
                type="button"
                className={`images-panel__main-dropzone ${
                  errors.mainImage ? "images-panel__main-dropzone--error" : ""
                }`}
                onClick={() => imageInputRefs.current[MAIN_IMAGE_INDEX]?.click()}
              >
                {formData.images[MAIN_IMAGE_INDEX] ? (
                  <img
                    src={formData.images[MAIN_IMAGE_INDEX].preview}
                    alt="Aperçu produit"
                    className="images-panel__main-preview"
                  />
                ) : (
                  <>
                    <ImagePlus size={32} className="images-panel__main-icon" />
                    <p className="images-panel__main-text">
                      Cliquez pour ajouter une image principale
                    </p>
                    <p className="images-panel__main-subtext">
                      ou glissez-déposez ici
                    </p>
                  </>
                )}
              </button>
              {errors.mainImage && (
                <span className="field__error">{errors.mainImage}</span>
              )}

              <h4 className="images-panel__subtitle">Images supplémentaires</h4>
              <div className="images-panel__grid">
                {formData.images.slice(1).map((img, i) => {
                  const realIndex = i + 1;
                  return (
                    <div key={realIndex}>
                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        ref={(el) => (imageInputRefs.current[realIndex] = el)}
                        onChange={handleImageChange(realIndex)}
                        className="images-panel__file-input"
                      />
                      <button
                        type="button"
                        className="images-panel__slot"
                        onClick={() => imageInputRefs.current[realIndex]?.click()}
                      >
                        {img ? (
                          <img
                            src={img.preview}
                            alt={`Aperçu ${realIndex}`}
                            className="images-panel__slot-preview"
                          />
                        ) : (
                          <>
                            <ImagePlus size={20} />
                            <span>Ajouter</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ---------- ACTIONS ---------- */}
          <div className="product-form__actions">
            <button type="button" className="btn-cancel" onClick={handleCancel}>
              Annuler
            </button>
            <button type="button" className="btn-save" onClick={handleSubmit}>
              Enregistrer le produit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}