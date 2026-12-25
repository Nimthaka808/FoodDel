import "./Footer.css";
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-logo">FoodDel</h3>
          <p>Fresh food delivered fast. Order your favorite dishes anytime!</p>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li>
              <a href="#menu">Menu</a>
            </li>
            <li>
              <a href="#offers">Offers</a>
            </li>
            <li>
              <a href="#contact">Contact</a>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact Us</h4>
          <p>Email: support@fooddel.com</p>
          <p>Phone: +94 12 345 6789</p>
        </div>

        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="footer-socials">
            <FaFacebook />
            <FaInstagram />
            <FaTwitter />
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} FoodDel. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
