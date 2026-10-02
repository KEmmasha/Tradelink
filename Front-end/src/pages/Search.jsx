import { FaSearch } from "react-icons/fa";
import { useState, useEffect } from "react";

import TradePerson from "./TradeProfile";
import Navbar from "../components/ui/Nav";
import Footer from "../components/ui/Footer";
import "../styles/Search.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export function Search() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setCategories(data.data || []);
      })
      .catch(() => {
        
      });
  }, []);

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async (category = selectedCategory) => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (search.trim()) {
        params.append("search", search.trim());
      }
     
      if (category) {
        params.append("category", category);
      }

      if (location.trim()) {
        params.append("location", location.trim());
      }

      const response = await fetch(
        `${API_URL}/tradespeople?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Search failed");
      }

      setResults(data.data || []);
    } catch (err) {
      console.error("Search error:", err);
      setError("Unable to load tradespeople. Please try again.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryName) => {
    setSelectedCategory(categoryName);
    handleSearch(categoryName);
  };

  return (
    <div className="search-page-container">
      <Navbar />

      <div className="search-hero">
        <h1>Find Trusted Professionals</h1>
        <p>Search by service, business name, or location to find the perfect expert for your needs.</p>
        
        <div className="search-bar-container">
          <div className="search-input-wrapper">
            <FaSearch color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by service or business name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="Search by address (e.g. Kumba, Cameroon)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="search-btn"
            onClick={() => handleSearch()}
          >
            Search
          </button>
        </div>
      </div>

      <div className="categories-container">
        <div 
          className={`category-pill ${selectedCategory === "" ? "active" : ""}`}
          onClick={() => handleCategoryClick("")}
        >
          All Categories
        </div>
        {categories.map((category) => (
          <div
            key={category._id}
            onClick={() => handleCategoryClick(category.name)}
            className={`category-pill ${selectedCategory === category.name ? "active" : ""}`}
          >
            {category.name}
          </div>
        ))}
      </div>

      <div className="search-results-section">
        {loading && <div className="loading-text">Loading tradespeople...</div>}
        
        {error && <div className="error-text">{error}</div>}
        
        {!loading && !error && results.length === 0 && (
          <div className="empty-text">No tradespeople found. Try adjusting your search criteria.</div>
        )}
        
        {!loading && !error && results.length > 0 && (
          <TradePerson tradespeople={results} />
        )}
      </div>

      <Footer />
    </div>
  );
}
