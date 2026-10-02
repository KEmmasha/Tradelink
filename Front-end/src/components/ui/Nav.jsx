import { Link } from "react-router-dom";
import { LuLink } from "react-icons/lu";
import { FaTimes } from "react-icons/fa";
import { useState } from "react";
import { FaBars } from "react-icons/fa";

function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <nav>
      <Link to="/">
        <div className="you">
          <LuLink className="footer-logo-mark" />
          <h1>
            Trade<span className="footer-logo-accent">Link</span>
          </h1>
        </div>
      </Link>

      <button className="menu-toggle" onClick={() => setOpen(!open)}>
        {open ? <FaTimes /> : <FaBars />}
      </button>

      <ul className={`trade ${open ? "trade-open" : ""}`}>
        <li onClick={() => setOpen(false)}>
          {" "}
          <Link to="/Search">Find a Pro</Link>
        </li>
        <li onClick={() => setOpen(false)}> <a href="#Works">How it works</a> </li>
        <li onClick={() => setOpen(false)}>
          {" "}
          <a href="#ForTradePeople">For Tadespeople</a>
        </li>
        <li onClick={() => setOpen(false)}>
          {" "}
          <a href="#Reviews"> Reviews</a>
        </li>
      </ul>

      <div className={`buttons ${open ? "buttons-open" : ""}`}>
        <Link to="/Login" onClick={() => setOpen(false)}>
          <button className="sign">Sign in</button>
        </Link>
        <Link to="/create" onClick={() => setOpen(false)}>
          <button className="join">Join as a Pro</button>
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
