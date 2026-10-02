 import { FaFacebookF } from "react-icons/fa";
import { FaInstagram } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FaLinkedinIn } from "react-icons/fa";
import { LuLink } from "react-icons/lu";

 function Footer (){
  return(
    
          <footer className="footer">
            <div className="footer-top">
              <div className="footer-brand">
                <div className="footer-logo">
                  <LuLink className="footer-logo-mark" />
                  <b>
                    Trade<span className="footer-logo-accent">Link</span>
                  </b>
                </div>
                <p className="footer-desc">
                  The trusted marketplace connecting customers with verified local
                  tradespeople and artisans. Quality work, transparent pricing, real
                  reviews.
                </p>
                <div className="footer-social">
                  <a href="#">
                    <FaFacebookF />
                  </a>
                  <a href="#">
                    <FaInstagram />
                  </a>
                  <a href="#">
                    <FaXTwitter />
                  </a>
                  <a href="#">
                    <FaLinkedinIn />
                  </a>
                </div>
              </div>
    
              <div className="footer-col">
                <p className="footer-col-title">Discover</p>
                <li>
                  <a href="#">Find a Pro</a>
                </li>
                <li>
                  <a href="#">Trade categories</a>
                </li>
                <li>
                  <a href="#">How it works</a>
                </li>
                <li>
                  <a href="#">Reviews</a>
                </li>
              </div>
    
              <div className="footer-col">
                <p className="footer-col-title">For tradespeople</p>
                <li>
                  <a href="#">Join as a Pro</a>
                </li>
                <li>
                  <a href="#">Pro dashboard</a>
                </li>
                <li>
                  <a href="#">Verification</a>
                </li>
                <li>
                  <a href="#">Pricing & fees</a>
                </li>
              </div>
    
              <div className="footer-col">
                <p className="footer-col-title">Company</p>
                <li>
                  <a href="#">About us</a>
                </li>
                <li>
                  <a href="#">Trust & safety</a>
                </li>
                <li>
                  <a href="#">Contact</a>
                </li>
                <li>
                  <a href="#">Careers</a>
                </li>
              </div>
            </div>
    
            <div className="footer-bottom">
              <p>© 2026 TradeLink. All rights reserved.</p>
              <div className="footer-legal">
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
                <a href="#">Cookie Policy</a>
              </div>
            </div>
    
            <div className="footer-tags">
              <span className="footer-tag">Plumbing</span>
              <span className="footer-tag">Electrical</span>
              <span className="footer-tag">Carpentry</span>
              <span className="footer-tag">Painting & Decorating</span>
              <span className="footer-tag">Tiling & Flooring</span>
            </div>
          </footer>
  )
 }

 export default Footer