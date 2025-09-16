import "./Footer.css";
import mastercard from "../../assets/mastercard.png";
import visa from "../../assets/visa.png";
import facebook from "../../assets/facebook.svg";
import twitter from "../../assets/tweeter.svg";
import linkedin from "../../assets/linkedin.svg";
import logo from "../../../public/logo.png";
import tabby from "../../assets/tabby.png";
import tamara from "../../assets/tamara.png";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import applepay from "../../assets/applepay.png"
import instagram from "../../assets/instagram.svg"
import tiktok from "../../assets/tiktoky.png"

export default function Footer() {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === "en" ? "ar" : "en";
    i18n.changeLanguage(newLang);
  };

  const navtoInsta = () => {
    window.open("https://www.instagram.com/dealsmartdubai?igsh=MWpyb3Y4M3MycmNmZg%3D%3D&utm_source=qr", "_blank");
  }
  const navtoTiktok = () => {
    window.open("https://www.tiktok.com/@deal.smart?_t=ZS-8zkEPMB9JSP&_r=1", "_blank");
  }

  const navtoLinkedin = () => {
    window.open("https://www.linkedin.com/in/deal-smart-29a536372?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app", "_blank");
  }

  const navtoFacebook = () => {
    window.open("https://www.facebook.com/dealsmartdubai", "_blank");
  }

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
            <span onClick={navtoFacebook}><img src={facebook} alt="facebook" /></span>
            <span onClick={navtoLinkedin}><img src={linkedin} alt="linkedin" /></span>
            <span onClick={navtoInsta}><img src={instagram} alt="instagram" /></span>
            <span onClick={navtoTiktok}><img src={tiktok} alt="instagram" /></span>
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
