import { createContext, useContext, useState, useEffect } from "react";

// ------------------------------------------------------------------
// CONTEXTE PANIER GLOBAL + PERSISTANCE localStorage
//
// - Context API : rend le panier RÉACTIF (toutes les pages se
//   mettent à jour instantanément quand on ajoute/retire un article,
//   sans recharger la page).
// - localStorage : fait SURVIVRE le panier à un F5 ou une fermeture
//   du navigateur.
//
// Les deux sont complémentaires, pas interchangeables.
// ------------------------------------------------------------------

const CART_STORAGE_KEY = "elegance_cart";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Étape 1 : au tout premier rendu, on essaie de récupérer le panier
  // sauvegardé dans localStorage. S'il n'y en a pas (première visite,
  // ou storage vidé), on part d'un panier vide.
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Erreur de lecture du panier localStorage :", error);
      return [];
    }
  });

  // Étape 2 : à chaque fois que cartItems change (ajout, suppression,
  // modification de quantité), on réécrit automatiquement dans
  // localStorage. C'est la partie "persistance".
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Erreur d'écriture du panier localStorage :", error);
    }
  }, [cartItems]);

  const addToCart = (item) => {
    const itemId = `${item.productId}-${item.color.name}-${item.size}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, { ...item, id: itemId }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCartItems([]);

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalCount,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart doit être utilisé à l'intérieur d'un <CartProvider>");
  }
  return context;
}