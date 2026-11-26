import { Heart, Minus, Plus } from "lucide-react";
import { Link } from "wouter";
import { useCart } from "../../contexts/CartContext";
import { formatNaira, Product } from "../../data/products";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { cart, addToCart, updateQuantity, isSaved, toggleSaved } = useCart();
  const saved = isSaved(product.id);

  // Match default quick-add item in basket so shopper can adjust qty inline effortlessly
  const defaultCartItemId = `${product.id}__whole__`;
  const existingItem = cart.find((item) => item.cartItemId === defaultCartItemId);

  return (
    <article className={`product-card ${!product.inStock ? "is-sold-out" : ""}`}>
      <div className="product-image">
        <Link href={`/product/${product.id}`} aria-label={`View ${product.name}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>

        {product.badge && <span className="product-badge">{product.badge}</span>}

        <button
          type="button"
          className={`heart-button ${saved ? "is-saved" : ""}`}
          aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          onClick={() => toggleSaved(product)}
          title={saved ? "Saved" : "Save for later"}
        >
          <Heart size={15} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="product-content">
        <div className="product-topline">
          <span className={`availability ${product.inStock ? "" : "out"}`}>
            <span />
            {product.inStock ? "In stock" : "Sold out"}
          </span>
          <span className="product-weight">{product.weight}</span>
        </div>

        <Link href={`/product/${product.id}`} className="product-title-link">
          <h3>{product.name}</h3>
        </Link>

        <p>{product.description}</p>

        <div className="product-bottom">
          <div className="product-price-group">
            <div className="product-price-row">
              <strong>{formatNaira(product.price)}</strong>
              {product.originalPrice && product.originalPrice > product.price && (
                <s className="product-compare-price">{formatNaira(product.originalPrice)}</s>
              )}
            </div>
            <small>{product.priceNote}</small>
          </div>

          <div className="product-card-actions">
            {existingItem && product.inStock ? (
              <div className="card-qty-stepper" aria-label={`Quantity for ${product.name}`}>
                <button
                  type="button"
                  onClick={() => updateQuantity(existingItem.cartItemId, -1)}
                  aria-label={`Decrease ${product.name} quantity`}
                >
                  <Minus size={13} />
                </button>
                <span>{existingItem.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(existingItem.cartItemId, 1)}
                  aria-label={`Increase ${product.name} quantity`}
                >
                  <Plus size={13} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="add-pill-button"
                onClick={() => addToCart(product)}
                disabled={!product.inStock}
                aria-label={`Add ${product.name} to basket`}
              >
                <Plus size={15} />
                <span>{product.inStock ? "Add" : "Out"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
