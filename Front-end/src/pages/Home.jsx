import { FaSearch } from "react-icons/fa";
import { FaStar } from "react-icons/fa";
import { BsShieldCheck } from "react-icons/bs";
import logo from "../assets/images/profile.jpg";

import { LuFileText } from "react-icons/lu";
import { LuStar } from "react-icons/lu";
import { LuBadgeCheck } from "react-icons/lu";

import { LuTrendingUp } from "react-icons/lu";
import { FaTint } from "react-icons/fa";
import { FaBolt } from "react-icons/fa";
import { FaRulerCombined } from "react-icons/fa";
import { FaPaintRoller } from "react-icons/fa";
import { BsGrid3X3GapFill } from "react-icons/bs";
import { FaSeedling } from "react-icons/fa";
import { FaHome } from "react-icons/fa";
import { BsStars } from "react-icons/bs";

import { LuFileCheck } from "react-icons/lu";
import { LuShieldCheck } from "react-icons/lu";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/ui/nav";
import Footer from "../components/ui/footer";
import TradePerson from "./TradeProfile";

const API_BASE = import.meta.env.VITE_API_URL;


const categoryIcons = {
  Plumber: { icon: <FaTint />, color: "icon-blue" },
  Electrician: { icon: <FaBolt />, color: "icon-orange" },
  Carpenter: { icon: <FaRulerCombined />, color: "icon-grey" },
  Painter: { icon: <FaPaintRoller />, color: "icon-blue" },
  "Mason/Bricklayer": { icon: <BsGrid3X3GapFill />, color: "icon-orange" },
  Welder: { icon: <BsGrid3X3GapFill />, color: "icon-orange" },
  Roofer: { icon: <FaHome />, color: "icon-blue" },
  Tiler: { icon: <BsGrid3X3GapFill />, color: "icon-orange" },
  "HVAC Technician": { icon: <FaBolt />, color: "icon-orange" },
  Locksmith: { icon: <BsGrid3X3GapFill />, color: "icon-grey" },
  "Landscaper/Gardener": { icon: <FaSeedling />, color: "icon-grey" },
  "General Handyman": { icon: <BsStars />, color: "icon-orange" },
};
const defaultIcon = { icon: <BsStars />, color: "icon-grey" };

function Home() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [heroStats, setHeroStats] = useState({ avgRating: null, totalPros: null });
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("");
  const [postcode, setPostcode] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const [categoriesRes, tradespeopleRes] = await Promise.all([
          fetch(`${API_BASE}/api/categories`),
          fetch(`${API_BASE}/api/tradespeople`),
        ]);

        const categoriesResult = await categoriesRes.json();
        const tradespeopleResult = await tradespeopleRes.json();

        if (cancelled) return;

        const cats = categoriesResult.success ? categoriesResult.data || [] : [];
        const pros = tradespeopleResult.success ? tradespeopleResult.data || [] : [];

        setCategories(cats);

        
        const counts = {};
        pros.forEach((pro) => {
          (pro.categories || []).forEach((cat) => {
            counts[cat._id] = (counts[cat._id] || 0) + 1;
          });
        });
        setCategoryCounts(counts);

        const ratedPros = pros.filter((p) => p.ratingCount > 0);
        const avgRating = ratedPros.length
          ? ratedPros.reduce((sum, p) => sum + p.ratingAverage, 0) / ratedPros.length
          : null;

        setHeroStats({ avgRating, totalPros: pros.length });
      } catch {
        
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set("category", selectedCategory);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <>
      <Navbar />

      <section className="mememe">
        <div className="hero-badge">
          Trusted by {heroStats.totalPros ? `${heroStats.totalPros}+` : "thousands of"} customers across the UK
        </div>
        <div className="Hero">
          <div className="Hero-1">
            <h1 className="hire">
              Hire trusted local{" "}
              <span className="hire-accent">tradespeople</span>, without the
              guesswork
            </h1>
            <p className="verify">
              Discover verified plumbers, electricians, carpenters and more.
              Compare transparent quotes, read real reviews, and book with
              confidence.
            </p>
            <div className="input">
              <select
                name="service"
                id="service"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">What do you need</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Postcode or area"
                id="code"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
                disabled
                title="Location-based search isn't available yet — the backend has no geocoding wired up."
              />
              <button type="button" className="search1" onClick={handleSearch}>
                <FaSearch /> Search
              </button>
            </div>

            <div className="credentials">
              <p>
                <BsShieldCheck /> ID & credential verified
              </p>
              <p>
                <FaStar /> {heroStats.avgRating ? `${heroStats.avgRating.toFixed(1)}/5 average rating` : "New platform — be an early review"}
              </p>
              <p>
                <LuBadgeCheck /> Fair, transparent pricing
              </p>
            </div>
          </div>

          <div className="image">
            <img src={logo} alt="" />
            <div className="pos">
              <p className="yellow1">•</p> {heroStats.totalPros ?? "..."} verified pros
            </div>
            <div className="pos1">
              <p className="yellow">{heroStats.avgRating ? heroStats.avgRating.toFixed(1) : "—"}</p>
              <div>
                <b>Average Rating</b>
                <div>from verified reviews</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="browse">
        <p className="brown">BROWSE BY TRADE</p>
        <h1>Find the right professional for every job</h1>
        <p>
          Thousands of vetted specialists across every home and trade service
          you could need.
        </p>

        <div className="services">
          {loading && <p className="brown">Loading categories...</p>}
          {!loading && categories.length === 0 && (
            <p className="brown">No categories set up yet.</p>
          )}
          {categories.map((cat) => {
            const { icon, color } = categoryIcons[cat.name] || defaultIcon;
            return (
              <div
                className="ser"
                key={cat._id}
                onClick={() => navigate(`/search?category=${encodeURIComponent(cat.name)}`)}
                style={{ cursor: "pointer" }}
              >
                <div className={`ser-icon ${color}`}>{icon}</div>
                <h3>{cat.name}</h3>
                <span>{categoryCounts[cat._id] || 0} pros</span>
              </div>
            );
          })}
        </div>
      </section>

      <section id="Works" className="works">
        <p className="brown">HOW IT WORKS</p>
        <h1>From job to done in three simple steps</h1>

        <div className="container1">
          <div className="work1">
            <div className="work-top">
              <div className="work-icon icon-dark">
                <FaSearch />
              </div>
              <span className="work-num">1</span>
            </div>
            <h3>Search & compare</h3>
            <p>
              Describe your job, browse verified professionals nearby, and
              compare ratings, prices and portfolios side by side.
            </p>
          </div>
          <div className="work1">
            <div className="work-top">
              <div className="work-icon icon-orange">
                <LuFileText />
              </div>
              <span className="work-num">2</span>
            </div>
            <h3>Get transparent quotes</h3>
            <p>
              Send an enquiry with photos and your preferred date. Receive
              clear, itemised quotes with no hidden fees.
            </p>
          </div>
          <div className="work1">
            <div className="work-top">
              <div className="work-icon icon-grey">
                <LuStar />
              </div>
              <span className="work-num">3</span>
            </div>
            <h3>Hire & review</h3>
            <p>
              Track your job from enquiry to completion, then leave a review
              that helps the next customer decide.
            </p>
          </div>
        </div>
      </section>

      <section className="rated">
        <p className="brown">TOP RATED</p>
        <div className="rated1">
          <h1>Trusted professionals near you</h1>
          <a href="#" className="browse-all">
            Browse all tradespeople →
          </a>
        </div>

        <TradePerson />
      </section>

      <section className="trust">
        <div className="container4">
          <div className="trust-copy">
            <p className="brown">TRUST & SAFETY</p>
            <h1>We verify, so you can hire with total confidence</h1>
            <p>
              TradeLink is built on trust. Every tradesperson is vetted, every
              review is real, and every payment is protected — so you always
              know exactly who's coming through your door.
            </p>

            <div className="di-1">
              <div className="di-2">
                <div className="di-icon">
                  <LuBadgeCheck />
                </div>
                <div>
                  <h3>ID & credential verification</h3>
                  <p>
                    Every professional's identity, qualifications and insurance
                    are manually checked before they go live.
                  </p>
                </div>
              </div>

              <div className="di-2">
                <div className="di-icon">
                  <LuShieldCheck />
                </div>
                <div>
                  <h3>Insurance & guarantees</h3>
                  <p>
                    Pros carry public liability insurance, and every completed
                    job is covered by our workmanship guarantee.
                  </p>
                </div>
              </div>

              <div className="di-2">
                <div className="di-icon">
                  <LuFileCheck />
                </div>
                <div>
                  <h3>Real, moderated reviews</h3>
                  <p>
                    Only verified customers can leave reviews, and our team
                    moderates every one to keep feedback genuine.
                  </p>
                </div>
              </div>

              <div className="di-2">
                <div className="di-icon">
                  <BsShieldCheck />
                </div>
                <div>
                  <h3>Secure, transparent payments</h3>
                  <p>
                    Agree the price upfront. Funds are only released when you
                    confirm the job is done to your satisfaction.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="trust-image">
            <img src={logo} alt="" />
            <div className="trust-badge">
              <BsShieldCheck />
              <div>
                <b>100% of Pros verified</b>
                <div>Manual ID, qualification & insurance checks</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="Reviews"  className="cs-section">
        <p className="cs-eyebrow">Customer stories</p>
        <h1>Loved by customers across the country</h1>
        <div className="cs-rating">
          <FaStar /> <FaStar /> <FaStar /> <FaStar /> <FaStar />
          <span>4.8/5 from 12,000+ reviews</span>
        </div>

        <div className="cs-grid">
          <div className="cs-card">
            <div className="cs-stars">
              <FaStar /> <FaStar /> <FaStar /> <FaStar /> <FaStar />
            </div>
            <p className="cs-quote">
              I manage five properties and TradeLink has become my go-to. The
              enquiry tracking and messaging keep everything organised in one
              place.
            </p>
            <div className="cs-person">
              <div className="cs-avatar avatar-grey">MP</div>
              <div>
                <b className="cs-name">Meera Patel</b>
                <div className="cs-role">Landlord, Camden</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="ForTradePeople" className="ft-section">
        <div className="ft-content">
          <div className="ft-copy">
            <p className="ft-eyebrow">For tradespeople</p>
            <h1 className="ft-heading">
              Grow your business with a steady stream of local jobs
            </h1>
            <p className="ft-subtext">
              Join thousands of professionals who've replaced unreliable
              word-of-mouth with a reliable pipeline of verified, ready-to-hire
              customers.
            </p>

            <ul className="ft-benefits">
              <li className="ft-benefit">
                Build your professional profile in minutes
              </li>
              <li className="ft-benefit">Reach thousands of local customers</li>
              <li className="ft-benefit">
                Get verified and stand out from the crowd
              </li>
              <li className="ft-benefit">
                Keep 100% of your quote — no hidden fees
              </li>
            </ul>

            <div className="ft-actions">
              <button className="ft-join">Join as a Pro — it's free</button>
              <button className="ft-how">See how it works</button>
            </div>
          </div>

          <div className="ft-card">
            <div className="ft-card-header">
              <span>New enquiries</span>
              <span className="ft-badge">
                <LuTrendingUp /> +24% this month
              </span>
            </div>

            <div className="ft-enquiry">
              <LuFileText className="ft-enquiry-icon" />
              <div>
                <b>Bathroom refurbishment</b>
                <div className="ft-enquiry-meta">Hackney · 2m ago</div>
              </div>
              <span className="ft-enquiry-price">1,200 CFA</span>
            </div>

            <div className="ft-enquiry">
              <LuFileText className="ft-enquiry-icon" />
              <div>
                <b>EV charger installation</b>
                <div className="ft-enquiry-meta">Islington · 18m ago</div>
              </div>
              <span className="ft-enquiry-price">650 CFA</span>
            </div>

            <div className="ft-enquiry">
              <LuFileText className="ft-enquiry-icon" />
              <div>
                <b>Kitchen splashback tiling</b>
                <div className="ft-enquiry-meta">Brixton · 1h ago</div>
              </div>
              <span className="ft-enquiry-price">220 CFA</span>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Home;
