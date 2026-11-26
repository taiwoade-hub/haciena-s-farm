import { ChevronDown, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearch } from "wouter";
import PromoBannerStrip from "../components/banners/PromoBannerStrip";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import ProductCard from "../components/shop/ProductCard";
import { useStore } from "../contexts/StoreContext";

export default function Shop() {
  const searchString = useSearch();
  const { products, categories } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const cat = params.get("category");
    if (cat && categories.some((c) => c.slug === cat)) {
      setSelectedCategory(cat);
    } else if (!cat) {
      setSelectedCategory("all");
    }
  }, [searchString, categories]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      );
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [selectedCategory, searchTerm, sortBy, products]);

  return (
    <div className="site-shell">
      <Navbar />

      <main>
        <div className="page-header">
          <div className="page-width">
            <div className="breadcrumb-row">
              <Link href="/">Home</Link>
              <span>/</span>
              <span>Shop</span>
            </div>
            <h1>Organic Chicken &amp; Farm Eggs</h1>
            <p>
              Fresh, clean organic chicken dressed daily in Obadore, Lagos. Pick live birds, whole
              dressed chicken, custom cuts, or farm-fresh eggs.
            </p>
          </div>
        </div>

        <PromoBannerStrip placement="shop" />

        <div className="page-width shop-page-body">
          <div className="shop-controls-bar">
            <div className="shop-search-input">
              <Search size={16} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search organic chicken, cuts, eggs..."
                aria-label="Search products"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="shop-controls-right">
              <span className="shop-count-label">
                <strong>{filteredProducts.length}</strong> items
              </span>
              <div className="filter-select">
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  aria-label="Sort products"
                >
                  <option value="featured">Recommended</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
                <ChevronDown size={14} />
              </div>
            </div>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Product categories">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              className={selectedCategory === "all" ? "selected" : ""}
              onClick={() => setSelectedCategory("all")}
            >
              All ({products.length})
            </button>
            {categories.map((c) => (
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === c.slug}
                key={c.slug}
                className={selectedCategory === c.slug ? "selected" : ""}
                onClick={() => setSelectedCategory(c.slug)}
              >
                {c.name} ({c.itemCount ?? 0})
              </button>
            ))}
          </div>

          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={28} />
              <h3>No matching items</h3>
              <p>Try clearing your search or choosing another category.</p>
              <button
                type="button"
                className="primary-button"
                style={{ marginTop: "16px" }}
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchTerm("");
                }}
              >
                Show All Products
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
