import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ConnexionPage.css";
import sideImage from "./assets/Connexion_photo.png"; // adapte le chemin selon où tu ranges l'image
import axios from "axios";

export default function ConnexionPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "Email requis";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email invalide";
    if (!formData.password) newErrors.password = "Mot de passe requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
    const response = await axios.post(
      "http://localhost:3000/auth/login",
      formData
    );

    console.log(response.data);
    alert("login réussie");
    navigate("/addproduct")

  } catch (error) {
    console.log(error);
    alert("Erreur lors de la connexion");
  }
    // ------------------------------------------------------------
    // À remplacer par ton appel API une fois le backend prêt
    // ex: await axios.post("/api/auth/login", formData)
    // ------------------------------------------------------------
    console.log("Connexion :", formData);
  };

  return (
    <div className="connexion">
      <div className="connexion__image-wrap">
        <img src={sideImage} alt="Mode femme" className="connexion__image" />
      </div>

      <div className="connexion__form-wrap">
        <form className="connexion__form" onSubmit={handleSubmit} noValidate>
          <h1 className="connexion__title">Connexion</h1>

          <div className="field">
            <input
              type="email"
              placeholder="Adresse Email"
              value={formData.email}
              onChange={handleChange("email")}
              className={`field__input ${errors.email ? "field__input--error" : ""}`}
            />
            {errors.email && <span className="field__error">{errors.email}</span>}
          </div>

          <div className="field">
            <input
              type="password"
              placeholder="Mot de Passe"
              value={formData.password}
              onChange={handleChange("password")}
              className={`field__input ${errors.password ? "field__input--error" : ""}`}
            />
            {errors.password && <span className="field__error">{errors.password}</span>}
          </div>

          <div className="connexion__forgot">
            <a href="/mot-de-passe-oublie">Mot de passe oublié ?</a>
          </div>

          <button type="submit" className="connexion__submit" >
            Se connecter
          </button>

          <p className="connexion__signup-link">
            Nouveau client ?{" "}
            <a href="/inscription" onClick={(e) => { e.preventDefault(); navigate("/inscription"); }}>
              Créer un compte
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}