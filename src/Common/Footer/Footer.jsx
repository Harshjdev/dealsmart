import "./Footer.css";
import mastercard from "../../assets/card-mastercard.svg";
import visa from "../../assets/card-visa.svg";
import facebook from "../../assets/facebook.svg";
import twitter from "../../assets/tweeter.svg";
import linkedin from "../../assets/linkedin.svg";
import logo from "../../../public/logo.png";
import tabby from "../../assets/tabby.webp";
import tamara from "../../assets/tamara.webp";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import applepay from "../../assets/applepay.svg"

export default function Footer() {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === "en" ? "ar" : "en";
    i18n.changeLanguage(newLang);
  };

  return (
    <footer className="footer">
      <div className="footer-content-wrapper">
        {/* Contact Section */}
        {/* <div className="footer-section contact-us">
          <h4>{t("contactUs")}</h4>
          <div className="contact-item">
            <span className="icon"><MdOutlineEmail /></span>
            <span>{t("email")}</span>
          </div>
          <div className="contact-item">
            <span className="icon"><IoCall /></span>
            <span>{t("call")}</span>
          </div>
          <div className="follow-us">
            <h5>{t("followUs")}</h5>
            <div className="social-icons">
              <span><img src={facebook} alt="facebook" /></span>
              <span><img src={twitter} alt="twitter" /></span>
              <span><img src={linkedin} alt="linkedin" /></span>
            </div>
          </div>
          <div className="footer-links">
            <div className="footer-link-item">
              <span className="icon"><FaLocationDot /></span>
              <span>{t("address")}</span>
            </div>
            <div
              className="footer-link-item language-selector"
              onClick={toggleLanguage}
              style={{ cursor: "pointer" }}
            >
              <span className="icon"><CiGlobe /></span>
              <span>{t("language")}</span>
            </div>
          </div>
        </div> */}

        {/* Customer Service */}
        <div className="footer-section customer-service">
          <h4>{t("customerService")}</h4>
          <ul>
            <li><Link to="/contactus">{t("contactUs")}</Link></li>
            <li>{t("faqs")}</li>
            <li><Link to="/aboutus">About Us</Link></li>
          </ul>
        </div>

        <div className="footer-section deals-smart-advantage">
          <h4>{t("online")}</h4>
          <ul>
            <li>{t("trustedStore")}</li>
            <li>{t("secureTransactions")}</li>
            <li>{t("paymentOnDelivery")}</li>
            <li>{t("easypay")}</li>
            <li>{t("expressDelivery")}</li>
            <li>{t("clickCollect")}</li>
          </ul>
        </div>

        {/* About */}
        <div className="footer-section about-deals-smart">
          <h4>{t("about")}</h4>
          <ul>
            <li><Link to="/termsandconditions">{t("terms")}</Link></li>
            <li><Link to="/privacypolicy">{t("privacy")}</Link></li>
            <li>{t("blogs")}</li>
          </ul>
        </div>

        {/* Payment */}
        <div className="footer-section payment-method">
          <h4>{t("paymentMethod")}</h4>
          <div className="payment-icons-grid">
            <img src={mastercard} alt="mastercard" />
            <img src={visa} alt="visa" />
            <img src={tabby} alt="tabby" />
            <img src={tamara} alt="tamara" />
            <img src={applepay} alt="etihad" />
          </div>
        </div>
        <div className="follow-us">
          <h4 className="flwus">Follow Us </h4>
          <div className="social-icons">
            <span><img src={facebook} alt="facebook" /></span>
            <span><img src={twitter} alt="twitter" /></span>
            <span><img src={linkedin} alt="linkedin" /></span>
          </div>
        </div>
      </div>


      {/* Bottom */}
      <div className="footer-bottom">
        <div className="footerlogo">
          <img className="footerlogoimg" src={logo} alt="logo" />
        </div>
        <div className="copyright">
          <p>{t("copyright")}</p>
        </div>
      </div>

    </footer>
  );
}
