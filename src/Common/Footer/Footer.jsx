import "./Footer.css";
import visaimg from "../../assets/card-visa.svg"
import facebook from "../../assets/facebook.svg"
import instagram from "../../assets/instagram.svg"
import tweeter from "../../assets/tweeter.svg"
import linkedin from "../../assets/linkedin.svg"
import mastercardimg from "../../assets/card-mastercard.svg"
import logo from "../../../public/logo.png";
import American from "../../assets/american-ex.svg"
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-column">
          <h4>Shop</h4>
          <a href="#">New Releases</a>
          <Link to="/brands">Brand</Link>
        </div>
        <div className="footer-column">
          <h4>Information</h4>
          <Link to="/termsandconditions">Terms and conditions</Link>
          <Link to="/returnrefund">Return and Refund</Link>
          <Link to="/privacypolicy">Privacy Policy</Link>
        </div>
        <div className="footer-column">
          <h4>Navigate</h4>
          <li><Link to="/aboutus">About</Link></li>
          <li><Link to="/contactus">Contact</Link></li>
        </div>
        <div className="footer-column">
          <h4>Follow Us</h4>
          <p>
            Deal Smart Trading LLC
            <br />
            Dubai, UAE
          </p>
        </div>
        <div className="footer-column">
          <h4>Payment Methods</h4>
          <div className="payment-icons">
            <img src={visaimg} alt="Visa" />
            <img src={mastercardimg} alt="Mastercard" />
            <img src={American} alt="American Express" />
          </div>
        </div>
        <div className="social-media">
          <h3>Connect with Us</h3>
          <div className="socials">
            <img src={facebook} alt="" />
            <img src={instagram} alt="" />
            <img src={tweeter} alt="" />
            <img src={linkedin} alt="" />
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-left">
          <img src={logo} alt="Logo" className="footer-logo" />
        </div>
        <div className="footer-bottom-right">
          <p>2025 Deal Smart. All rights reserved</p>
        </div>
      </div>
    </footer>
  );
}
