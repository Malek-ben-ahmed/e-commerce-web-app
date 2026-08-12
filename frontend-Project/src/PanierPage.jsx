import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import logo from "./assets/logo_image.jpg";
import "./PanierPage.css";

// ------------------------------------------------------------------
// MOCK DATA — à remplacer par ton vrai state panier (Context / API)
// une fois le backend prêt. Chaque item reflète ce qui a été ajouté
// depuis InfoPage : produit + couleur + taille + quantité.
// ------------------------------------------------------------------
const initialCartItems = [
  {
    id: "1-noir-m",
    productId: 1,
    name: "Combinaison Pantalon Noire",
    price: 89.0,
    color: { name: "Noire", hex: "#1a1a1a" },
    size: "M",
    quantity: 1,
    image: "https://placehold.co/400x500/e8ccc4/1a1a1a?text=Combinaison+Noire",
  },
];

const navLinks = ["Nouveautés", "Robes", "Tops", "Pantalons", "Accessoires"];

export default function PanierPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState(initialCartItems);

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const updateQuantity = (id, delta) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const removeItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCheckout = () => {
    // ------------------------------------------------------------
    // À remplacer par la navigation vers la page de commande / paiement
    // ------------------------------------------------------------
    navigate("/commande");
  };

  return (
    <div className="panier-page">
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
            <button className="icon-btn" aria-label="Panier">
              <span className="icon-btn__badge">{totalCount}</span>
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

      {/* ---------- CONTENU ---------- */}
      <main className="panier">
        <h1 className="panier__title">Mon Panier</h1>
        <div className="panier__breadcrumb">
          Accueil <span>›</span> Panier
        </div>

        {cartItems.length === 0 ? (
          <div className="panier__empty">
            <p>Votre panier est vide.</p>
            <button className="btn btn--filled" onClick={() => navigate("/")}>
              Continuer mes achats
            </button>
          </div>
        ) : (
          <>
            <div className="panier__items">
              {cartItems.map((item) => (
                <div key={item.id} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-item__image" />

                  <div className="cart-item__info">
                    <h3 className="cart-item__name">{item.name}</h3>

                    <div className="cart-item__meta">
                      <span className="cart-item__meta-label">Couleur :</span>
                      <span
                        className="cart-item__color-dot"
                        style={{ backgroundColor: item.color.hex }}
                      />
                      <span>{item.color.name}</span>
                    </div>

                    <p className="cart-item__size">Taille : {item.size}</p>

                    <p className="cart-item__price">
                      €{item.price.toFixed(2).replace(".", ",")}
                    </p>
                  </div>

                  <div className="cart-item__actions">
                    <div className="quantity-selector">
                      <button
                        className="quantity-selector__btn"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label="Diminuer la quantité"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="quantity-selector__value">{item.quantity}</span>
                      <button
                        className="quantity-selector__btn"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label="Augmenter la quantité"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <button
                      className="cart-item__delete"
                      onClick={() => removeItem(item.id)}
                      aria-label="Supprimer l'article"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ---------- FOOTER ACTIONS ---------- */}
            <div className="panier__footer">
              <button className="panier__continue" onClick={() => navigate("/")}>
                <ArrowLeft size={16} />
                Continuer mes achats
              </button>

              <button className="panier__checkout" onClick={handleCheckout}>
                Passer la commande
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}