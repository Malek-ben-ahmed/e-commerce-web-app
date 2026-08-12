import { useState,useEffect } from "react";
import { Heart, Search, ShoppingBag, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { FaInstagram, FaFacebook, FaWhatsapp } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import logo from "./assets/logo_image.jpg";
import "./HomePage.css";
import axios from "axios";

// ------------------------------------------------------------------
// MOCK DATA — à remplacer par un appel API une fois la DB en place
// ex: const { data } = await axios.get("/api/products?category=collection-automne")
// ------------------------------------------------------------------



const heroSlides = [
  {
    id: 1,
    title: "Collection Automne",
    cta: "Découvrir maintenant",
    image: "https://placehold.co/1400x600/b89d8a/ffffff?text=Collection+Automne",
  },
];

const navLinks = ["Robes", "Chemise", "Pantalons", "Pulls","Maillot"];
const categories = ["Robes", "Chemise", "Pantalons", "Pulls","Maillot"];
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const colors = [{"hex": "#c9a68f", "name": "Beige"}, {"hex": "#a85c50", "name": "Rose"}, {"hex": "#2f3548", "name": "Bleu Marine"}, {"hex": "#1a1a1a", "name": "Noir"}, {"hex": "#a85c2e", "name": "Terracotta"}];

export default function HomePage() {
  const navigate = useNavigate();
  const [slideIndex, setSlideIndex] = useState(0);
  const [priceRange, setPriceRange] = useState([10, 500]);
  const[categoryChecked,setCategoryChecked]=useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColor, setSelectedColor] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem("wishlist");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [Products,setProducts]=useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [openSections, setOpenSections] = useState({
    prix: true,
    categories: true,
    tailles: true,
    couleurs: true,
  });
  const getProduct=async()=>{
  try{
  const response=await axios.get("http://localhost:3000/products/getProducts");
  console.log(response.data);
  setProducts(response.data);
  }catch(error){
    console.log(error);
  }}
  useEffect(() => {
  getProduct();
  }, []);

 const ProductsByCategory= async (category) => {
    try {
      const response = await axios.get(`http://localhost:3000/products/getProductByCategory/${category}`);
      console.log(response.data);
      setProducts(response.data);
    } catch (error) {
      console.log(error);
    }
  };
  const ProductsBySize = async (selectedSizes) => {
    try {
      const response = await axios.get(`http://localhost:3000/products/getProducts`);
      const filteredProducts = response.data.filter((product) => {
        const productSizes = JSON.parse(product.ProductSizes || "[]");
        return selectedSizes.some((size) => productSizes.includes(size));
      });
      setProducts(filteredProducts);
    } catch (error) {
      console.log(error);
    }
  };
  const ProductsByColor = async (selectedColor) => {
    try {
      const response = await axios.get(`http://localhost:3000/products/getProducts`);
      const filteredProducts = response.data.filter((product) => {
        const productColors = JSON.parse(product.ProductColors || "[]");
        return productColors.includes(selectedColor);
      });
      setProducts(filteredProducts);
    } catch (error) {
      console.log(error);
    }
  };
  const ProductsByPriceRange = async (minPrice, maxPrice) => {
    try {
      const response = await axios.get(`http://localhost:3000/products/getProducts`);
      const filteredProducts = response.data.filter(
        (product) => product.ProductPrice >= minPrice && product.ProductPrice <= maxPrice
      );
      setProducts(filteredProducts);
    } catch (error) {
      console.log(error);
    }
  };
  const SortedProductsinlowerPrice= async () => {
    try {
      const response = await axios.get(`http://localhost:3000/products/getProducts`);
      const sortedProducts = response.data.sort((a, b) => a.ProductPrice - b.ProductPrice);
      setProducts(sortedProducts);
    } catch (error) {
      console.log(error);
    }
  };
  const SortedProductsinhigherPrice= async () => {
    try {
      const response = await axios.get(`http://localhost:3000/products/getProducts`);
      const sortedProducts = response.data.sort((a, b) => b.ProductPrice - a.ProductPrice);
      setProducts(sortedProducts);
    } catch (error) {
      console.log(error);
    }
  };
  
 const ProducfilteredByCategory = async (categoryChecked) => {
  try {
    const response = await axios.get(`http://localhost:3000/products/getProducts`);
    const filteredProducts = response.data.filter((product) => {
      return categoryChecked.includes(product.categoryProduct);
    });
    setProducts(filteredProducts);
  } catch (error) {
    console.log(error);
  }
};
const togglecategory = (category) => {
  const newCategories = categoryChecked.includes(category)
    ? categoryChecked.filter((c) => c !== category)
    : [...categoryChecked, category];

  setCategoryChecked(newCategories);
  ProducfilteredByCategory(newCategories);
};
console.log("checked:",categoryChecked);
  const toggleSection = (section) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
   
  };

  
  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
    ProductsBySize(selectedSizes);
  };
  const toggleColor = (color) => {
    setSelectedColor((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
    ProductsByColor(selectedColor);
  }

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  console.log(wishlist);
  useEffect(() => {
    console.log("Wishlist avant sauvegarde :", [...wishlist]);

  localStorage.setItem(
    "wishlist",
    JSON.stringify([...wishlist])
  );
}, [wishlist]);
const getProductByWishlist = async () => {
  try {
    const wishlistIds = JSON.parse(localStorage.getItem("wishlist")) || [];
    if (wishlistIds.length === 0) {
      setProducts([]);
      return;
    }
   const response = await axios.get(`http://localhost:3000/products/getProducts`);
    console.log(response.data.idProducts);
    const filteredProducts = response.data.filter((product) =>
      wishlistIds.includes(product.idProducts)
    );
    setProducts(filteredProducts);
  } catch (error) {
    console.log(error);
  }
};
const handleSearch = async () => {
  try {
    const response = await axios.get(`http://localhost:3000/products/getProducts`);
    const filteredProducts = response.data.filter((product) =>
      product.ProductName.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setProducts(filteredProducts);
  } catch (error) {
    console.log(error);
  }
};
  const addToCart = () => setCartCount((c) => c + 1);

  const prevSlide = () =>
    setSlideIndex((i) => (i === 0 ? heroSlides.length - 1 : i - 1));
  const nextSlide = () =>
    setSlideIndex((i) => (i === heroSlides.length - 1 ? 0 : i + 1));

  const handleSearchToggle = () => {
    setIsSearchOpen((open) => !open);
    if (isSearchOpen) setSearchQuery("");
  };

  const slide = heroSlides[slideIndex];

  return (
    <div className="page">
      {/* ---------- HEADER ---------- */}
      <header className="header">
        <div className="header__top">
          
          <div className="brand">
            <img src={logo} alt="Logo" className="brand__logo" width="100" height="30" />
          </div>
           <div className="header__spacer" />
          {/* Un seul bloc d'actions — la recherche inline s'affiche dedans, elle ne remplace jamais les boutons */}
          <div className="header__actions">
            <button className="btn btn--outline" onClick={() => navigate("/inscription")}>
              S'inscrire
            </button>
            <button className="btn btn--filled" onClick={() => navigate("/connexion")}>
              Se connecter
            </button>

            <div className={`search-inline ${isSearchOpen ? "search-inline--open" : ""}`}>
              <input
                type="text"
                autoFocus={isSearchOpen}
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => {setSearchQuery(e.target.value),handleSearch()}}
                className="search-inline__input"
              />
            </div>

            <button className="icon-btn" aria-label="Rechercher" onClick={handleSearchToggle}>
              <Search size={20} />
              <span className="icon-btn__label">Rechercher</span>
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
              <button
                key={link}
                onClick={() => ProductsByCategory(link)}
                className="nav__link"
              >
                {link.toUpperCase()}
              </button>
            ))}
         </nav>
      </header>

      {/* ---------- HERO ---------- */}
      <section className="hero">
        <button className="hero__arrow hero__arrow--left" onClick={prevSlide} aria-label="Précédent">
          <ChevronLeft size={28} />
        </button>

        <img src={slide.image} alt={slide.title} className="hero__image" />

        <div className="hero__content">
          <h2 className="hero__title">{slide.title}</h2>
          <button className="btn btn--filled btn--lg">{slide.cta}</button>
        </div>

        <button className="hero__arrow hero__arrow--right" onClick={nextSlide} aria-label="Suivant">
          <ChevronRight size={28} />
        </button>

        <div className="hero__dots">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              className={`hero__dot ${i === slideIndex ? "hero__dot--active" : ""}`}
              onClick={() => setSlideIndex(i)}
              aria-label={`Aller à la diapositive ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ---------- MAIN CONTENT ---------- */}
      <main className="content">
        {/* ----- Sidebar filtres ----- */}
        <aside className="filters">
          <h3 className="filters__title">Filtres</h3>

          <div className="filters__group">
            <button
              className="filters__label filters__label--toggle"
              onClick={() => toggleSection("prix")}
              aria-expanded={openSections.prix}
            >
              <span>Prix</span>
              <ChevronDown
                size={16}
                className={`filters__chevron ${
                  openSections.prix ? "filters__chevron--open" : ""
                }`}
              />
            </button>
            {openSections.prix && (
              <div className="filters__body">
                <input
                  type="range"
                  min="10"
                  max="500"
                  step="5"
                  value={priceRange[1]}
                  onChange={(e) =>
                    setPriceRange([priceRange[0],e.target.value],ProductsByPriceRange(priceRange[0],e.target.value))
                  }
                  className="filters__range"
                />
                <div className="filters__range-values">
                  <span>{priceRange[0]}dt</span>
                  <span>{priceRange[1]}dt</span>
                </div>
              </div>
            )}
          </div>

          <div className="filters__group">
            <button
              className="filters__label filters__label--toggle"
              onClick={() => toggleSection("categories")}
              aria-expanded={openSections.categories}
            >
              <span>Catégories</span>
              <ChevronDown
                size={16}
                className={`filters__chevron ${
                  openSections.categories ? "filters__chevron--open" : ""
                }`}
              />
            </button>
            {openSections.categories && (
              <div className="filters__body">
                {categories.map((cat) => (
                  <label key={cat} className="filters__checkbox">
                    <input type="checkbox"  value={cat} onChange={(e)=>{togglecategory(e.target.value)}}/>
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="filters__group">
            <button
              className="filters__label filters__label--toggle"
              onClick={() => toggleSection("tailles")}
              aria-expanded={openSections.tailles}
            >
              <span>Tailles</span>
              <ChevronDown
                size={16}
                className={`filters__chevron ${
                  openSections.tailles ? "filters__chevron--open" : ""
                }`}
              />
            </button>
            {openSections.tailles && (
              <div className="filters__body">
                <div className="filters__sizes">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      className={`size-btn ${
                        selectedSizes.includes(size) ? "size-btn--active" : ""
                      }`}
                      onClick={() => toggleSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="filters__group">
            <button
              className="filters__label filters__label--toggle"
              onClick={() => toggleSection("couleurs")}
              aria-expanded={openSections.couleurs}
            >
              <span>Couleurs</span>
              <ChevronDown
                size={16}
                className={`filters__chevron ${
                  openSections.couleurs ? "filters__chevron--open" : ""
                }`}
              />
            </button>
            {openSections.couleurs && (
              <div className="filters__body">
                <div className="filters__colors">
                  {colors.map(({hex, name}) => (
                    <button
                      key={hex}
                      className={`color-swatch ${
                        selectedColor === name ? "color-swatch--active" : ""
                      }`}
                      style={{ backgroundColor: hex}}
                      onClick={() => {setSelectedColor(name),console.log(name),ProductsByColor(name)}}
                      aria-label={`Couleur ${name}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ----- Grille produits ----- */}
        <section className="products">
          <div className="product_header">
            <div className="products__breadcrumb">
            </div>

            <div className="products__toolbar">
              <span>Trié par:</span>
              <select className="products__sort" onChange={(e) => {
                if (e.target.value === "lowerPrice") {
                  SortedProductsinlowerPrice();
                } else if (e.target.value === "higherPrice") {
                  SortedProductsinhigherPrice();
                }
                else if (e.target.value === "wishlist") {
                  getProductByWishlist();
                }
              }}>
               
                <option value="wishlist">Customer Favorites</option>
                <option value = "lowerPrice">Prix croissant</option>
                <option value = "higherPrice">Prix décroissant</option>
              </select>
              <span className="products__count">
                {Products.length} résultats
              </span>
            </div>
          </div>

          <div className="products__grid">
            {Products.map((product) => (
              <article key={product.idProducts} className="product-card">
                <div
                  className="product-card__image-wrap"
                  onClick={() => navigate(`/produit/${product.idProducts}`)}
                  role="button"
                  tabIndex={0}
                >
                  <img
                    src={`http://localhost:3000${JSON.parse(product.ProductImages)[0]}`}                    
                    alt={product.ProductName}
                    className="product-card__image"
                  />
                  <button
                    className={`product-card__wishlist ${
                      wishlist.has(product.idProducts)
                        ? "product-card__wishlist--active"
                        : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.idProducts);
                    }}
                    aria-label="Ajouter aux favoris"
                  >
                    <Heart
                      size={30}
                      fill={wishlist.has(product.idProducts) ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <h3
                  className="product-card__name"
                  onClick={() => navigate(`/produit/${product.idProducts}`)}
                  role="button"
                  tabIndex={0}
                >
                  {product.ProductName}
                </h3>
                <p className="product-card__price">
                  Prix {product.ProductPrice} €
                </p>
                <button className="btn btn--filled btn--full--panier" onClick={addToCart}>
                  Ajouter au panier
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* ---------- FOOTER ---------- */}
      <footer className="footer">
        <div className="footer__brand">
          <img src={logo} alt="Logo" className="brand__logo_footer" width="100" height="30" />
        </div>
        <p className="footer__contact">
          contact@eleganceboutique.com | +33 1 23 45 67 89
        </p>
        <div className="footer__socials">
          <a href="#instagram" aria-label="Instagram"><FaInstagram size={24} /></a>
          <a href="#facebook" aria-label="Facebook"><FaFacebook size={24} /></a>
          <a href="#whatsapp" aria-label="WhatsApp"><FaWhatsapp size={24} /></a>
        </div>
        <p className="footer__legal">
          À propos de nous | Conditions générales de vente | Politique de
          confidentialité | Mentions légales
        </p>
      </footer>
    </div>
  );
}