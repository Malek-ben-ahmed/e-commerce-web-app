import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import './index.css'
import App from './HomePage.jsx'
import HomePage from './HomePage.jsx'
import InscriptionPage from './InscriptionPage.jsx'
import ConnexionPage from './ConnexionPage.jsx';
import InfoPage from './InfoPage.jsx';
import PanierPage from './PanierPage.jsx';
import { CartProvider } from "./CartContext";
import AddProduct from './AddProduct.jsx';

createRoot(document.getElementById('root')).render(
<CartProvider>
 <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/inscription" element={<InscriptionPage />} />
        <Route path="/connexion" element={<ConnexionPage/>}/>
        <Route path="/produit/:id" element={<InfoPage />} />
        <Route path="/panier" element={<PanierPage/>} />
        <Route path="addproduct" element={<AddProduct/>} />
      </Routes>
 </BrowserRouter>
 </CartProvider>
)
