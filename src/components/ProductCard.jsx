
import { Heart, ShoppingCart, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ item }) {
  const { addItem } = useCart();

  const {
    addItem: addToWish,
    removeItem,
    isInWishlist,
  } = useWishlist();

  const inWish = isInWishlist(item._id);

  const price = Number(item.price) || 0;
  const stock = Number(item.countInStock) || 0;

  // Support both string and object category formats
  const category =
    typeof item.category === 'string'
      ? item.category
      : item.category?.name || 'Category';

  // Toggle wishlist
  const toggleWishlist = () => {
    if (inWish) {
      removeItem(item._id);
    } else {
      addToWish(item);
    }
  };

  // Add product to cart
  const handleAddToCart = () => {
    if (stock <= 0) return;
    addItem(item);
  };

  return (
    <div className="product-card">

      {/* Product Image */}
      <div className="img-wrap">
        <Link to={`/product/${item._id}`}>
          <img
            src={
              item.image ||
              'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80'
            }
            alt={item.name}
            loading="lazy"
          />
        </Link>

        {item.discount > 0 && (
          <span className="badge-sale">
            -{item.discount}%
          </span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          className={`wishlist-btn ${inWish ? 'active' : ''}`}
          onClick={toggleWishlist}
          aria-label={
            inWish ? 'Remove from wishlist' : 'Add to wishlist'
          }
        >
          <Heart
            size={18}
            fill={inWish ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      {/* Product Details */}
      <div className="card-body">

        {/* Category */}
        <div
          style={{
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
            marginBottom: 4,
          }}
        >
          {category}
        </div>

        {/* Brand */}
        {item.brand && (
          <div
            style={{
              color: 'var(--text-dim)',
              fontSize: '0.75rem',
              marginBottom: 4,
            }}
          >
            {typeof item.brand === 'string'
              ? item.brand
              : item.brand?.name}
          </div>
        )}

        {/* Product Name */}
        <Link
          to={`/product/${item._id}`}
          style={{
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          <h3
            style={{
              fontSize: '1.1rem',
              marginBottom: 8,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {item.name}
          </h3>
        </Link>

        {/* Price */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <span className="price">
            ${price.toFixed(2)}
          </span>

          {item.oldPrice != null && Number(item.oldPrice) > price && (
            <span className="old-price">
              ${Number(item.oldPrice).toFixed(2)}
            </span>
          )}
        </div>

        {/* Rating */}
        <p
          style={{
            fontSize: '0.8rem',
            marginBottom: 8,
            color: 'var(--text-muted)',
          }}
        >
          ⭐ {Number(item.rating || 0).toFixed(1)}
          {' '}({item.numReviews || 0} reviews)
        </p>

        {/* Stock Availability */}
        <p
          style={{
            fontSize: '0.8rem',
            marginBottom: 12,
            color: stock <= 0
              ? 'var(--secondary)'
              : 'var(--success)',
          }}
        >
          {stock <= 0
            ? 'Out of Stock'
            : `${stock} available`}
        </p>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            gap: 8,
          }}
        >
          <button
            type="button"
            className="btn btn-outline"
            style={{
              flex: 1,
              justifyContent: 'center',
            }}
            onClick={handleAddToCart}
            disabled={stock <= 0}
          >
            <ShoppingCart size={16} />
            {stock <= 0 ? 'Unavailable' : 'Add to Cart'}
          </button>

          <Link
            to={`/product/${item._id}`}
            className="btn btn-secondary"
            aria-label="View product"
            style={{
              padding: '10px 12px',
            }}
          >
            <Eye size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
