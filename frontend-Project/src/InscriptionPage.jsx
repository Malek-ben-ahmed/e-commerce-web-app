import { useState } from "react";
import { Calendar } from "lucide-react";
import sideImage from "./assets/inscription_photo.jpg"; // adapte le chemin selon où tu ranges l'image
import "./InscriptionPage.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
export default function InscriptionPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    birthDate: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field) =>(e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Nom complet requis";
    if (!formData.email.trim()) newErrors.email = "Email requis";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email invalide";
    if (!formData.phone.trim()) newErrors.phone = "Téléphone requis";
    else if (formData.phone.length < 8 || formData.phone.length >= 9)
      newErrors.phone = "Numéro de téléphone invalide";
    if (!formData.birthDate) newErrors.birthDate = "Date de naissance requise";
    if (formData.password.length < 6)
      newErrors.password = "6 caractères minimum";
    if (formData.confirmPassword !== formData.password)
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
    const response = await axios.post(
      "http://localhost:3000/auth/register",
      formData
    );

    console.log(response.data);
    alert("Inscription réussie.Maintenant, vous pouvez vous connecter.");
    navigate("/connexion");

  } catch (error) {
    if (error.response) {
      console.log("Erreur SQL :", error.response.data);
      if (error.response.data.message === "Cet email est déjà utilisé") {
        alert("Cet email est déjà utilisé");
      } else {
        alert("Erreur lors de l'inscription");
      }
      console.log("Inscription :", formData);
    } else {
      console.log("Erreur :", error);
      alert("Erreur lors de l'inscription");
      console.log("Inscription :", formData);
    }
  }
  };
    


  return (
    <div className="inscription">
      <div className="inscription__image-wrap">
        <img
          src={sideImage}
          alt="Mode femme"
          className="inscription__image"
        />
      </div>

      <div className="inscription__form-wrap">
        <form className="inscription__form" onSubmit={handleSubmit} noValidate>
          <h1 className="inscription__title">Inscription</h1>

          <div className="field">
            <input
              type="text"
              placeholder="Nom Complet"
              value={formData.fullName}
              onChange={handleChange("fullName")}
              className={`field__input ${errors.fullName ? "field__input--error" : ""}`}
            />
            {errors.fullName && <span className="field__error">{errors.fullName}</span>}
          </div>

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
              type="tel"
              placeholder="Numéro de Téléphone"
              value={formData.phone}
              onChange={handleChange("phone")}
              className={`field__input ${errors.phone ? "field__input--error" : ""}`}
            />
            {errors.phone && <span className="field__error">{errors.phone}</span>}
          </div>

          <div className="field">
            <div className="field__date-wrap">
              <input
                id="birthDate"
                type="date"
                value={formData.birthDate}
                onChange={handleChange("birthDate")}
                className={`field__input field__input--date ${
                  errors.birthDate ? "field__input--error" : ""
                }`}
              />
              <Calendar size={18} className="field__date-icon" />
            </div>
            {errors.birthDate && <span className="field__error">{errors.birthDate}</span>}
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

          <div className="field">
            <input
              type="password"
              placeholder="Confirmer Mot de Passe"
              value={formData.confirmPassword}
              onChange={handleChange("confirmPassword")}
              className={`field__input ${
                errors.confirmPassword ? "field__input--error" : ""
              }`}
            />
            {errors.confirmPassword && (
              <span className="field__error">{errors.confirmPassword}</span>
            )}
          </div>

          <button type="submit" className="inscription__submit">
            S'inscrire
          </button>

          <p className="inscription__login-link">
            Déjà un compte ? <a href="/connexion">Connecte-toi</a>
          </p>
        </form>
      </div>
    </div>
  );
}