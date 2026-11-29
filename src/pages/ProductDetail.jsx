
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingCart,
  Check,
  Shield,
  Truck,
  RotateCcw
} from 'lucide-react';

import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';

const API_URL = `${
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
}/api/products`;

export default function ProductDetail() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);

  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { addItem } = useCart();

  const {
    addItem: addWish,
    removeItem: removeWish,
    isInWishlist
  } = useWishlist();

  // Fetch product from MongoDB
  useEffect(() => {
    const controller = new AbortController();

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');
        setProduct(null);
        setSimilarProducts([]);
        setQty(1);

        const response = await fetch(`${API_URL}/${id}`, {
          signal: controller.signal
        });

        if (response.status === 404) {
          throw new Error('Product not found');
        }

        if (!response.ok) {
          throw new Error('Unable to load product');
        }

        const data = await response.json();

        setProduct(data);

        // Fetch similar products from the same category
        if (data.category) {
          const similarResponse = await fetch(
            `${API_URL}?category=${encodeURIComponent(data.category)}`,
            { signal: controller.signal }
          );

          if (similarResponse.ok) {
            const similarData = await similarResponse.json();

            setSimilarProducts(
              (similarData.products || [])
                .filter(item => item._id !== data._id)
                .slice(0, 4)
            );
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Product detail error:', err);
          setError(err.message || 'Something went wrong');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  // Loading screen
  if (loading) {
    return (
      <div
        className="section container"
        style={{ textAlign: 'center', padding: 80 }}
      >
        <h2>Loading product...</h2>
      </div>
    );
  }

  // Error screen
  if (error || !product) {
    return (
      <div
        className="section container"
        style={{ textAlign: 'center', padding: 80 }}
      >
        <h2>{error || 'Product not found'}</h2>

        <Link
          to="/products"
          className="btn btn-primary"
          style={{ marginTop: 20 }}
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const stock = Number(product.countInStock || 0);
  const inWish = isInWishlist(product._id);

  const toggleWishlist = () => {
    if (inWish) {
      removeWish(product._id);
    } else {
      addWish(product);
    }
  };

  const handleAddToCart = () => {
    if (qty > 0 && qty <= stock) {
      addItem(product, qty);
    }
  };

  return (
    <div className="section container fade-in">

      {/* Breadcrumb */}
      <div
        style={{
          padding: '8px 0 24px',
          fontSize: '0.9rem',
          color: 'var(--text-muted)'
        }}
      >
        <Link to="/" style={{ color: 'var(--text-dim)' }}>
          Home
        </Link>

        {' / '}

        <Link
          to={`/products?category=${encodeURIComponent(product.category || '')}`}
          style={{ color: 'var(--text-dim)' }}
        >
          {product.category || 'Category'}
        </Link>

        {' / '}

        <span style={{ color: 'var(--text)' }}>
          {product.name}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 48,
          flexWrap: 'wrap',
          marginBottom: 60
        }}
      >

        {/* Product Image */}
        <div style={{ flex: '1 1 400px' }}>
          <div
            style={{
              background: 'var(--bg2)',
              borderRadius: 'var(--card-radius)',
              overflow: 'hidden',
              border: '1px solid var(--glass-border)',
              aspectRatio: '1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <img
              src={product.image}
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }}
            />
          </div>
        </div>

        {/* Product Information */}
        <div style={{ flex: '1 1 400px' }}>

          <div
            style={{
              color: 'var(--text-muted)',
              marginBottom: 8,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: 1
            }}
          >
            {product.category || 'Category'}
          </div>

          <h1
            style={{
              fontSize: '2.4rem',
              marginBottom: 16
            }}
          >
            {product.name}
          </h1>

          {/* Brand */}
          {product.brand && (
            <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
              Brand: {product.brand}
            </p>
          )}

          {/* Rating and Stock */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 24,
              flexWrap: 'wrap'
            }}
          >
            <div className="stars">
              {[1, 2, 3, 4, 5].map(i => (
                <Star
                  key={i}
                  size={18}
                  fill={
                    i <= Math.round(product.rating || 0)
                      ? 'currentColor'
                      : 'none'
                  }
                  color={
                    i <= Math.round(product.rating || 0)
                      ? 'currentColor'
                      : 'var(--text-dim)'
                  }
                />
              ))}
            </div>

            <span
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.9rem'
              }}
            >
              {Number(product.rating || 0).toFixed(1)} (
              {product.numReviews || 0} reviews)
            </span>

            <span style={{ color: 'var(--text-dim)' }}>|</span>

            {stock > 0 ? (
              <span
                style={{
                  color: 'var(--success)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}
              >
                <Check size={16} />
                In Stock ({stock})
              </span>
            ) : (
              <span style={{ color: 'var(--error)', fontWeight: 600 }}>
                Out of Stock
              </span>
            )}
          </div>

          {/* Price */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 16,
              marginBottom: 32
            }}
          >
            <span
              style={{
                fontSize: '2.2rem',
                fontWeight: 800,
                color: 'var(--primary-light)'
              }}
            >
              ${Number(product.price).toFixed(2)}
            </span>

            <span
              style={{
                marginLeft: 'auto',
                fontSize: '0.85rem',
                color: 'var(--text-muted)'
              }}
            >
              Tax included
            </span>
          </div>

          {/* Actual Description */}
          <p
            style={{
              color: 'var(--text-muted)',
              fontSize: '1.05rem',
              lineHeight: 1.7,
              marginBottom: 32
            }}
          >
            {product.description}
          </p>

          {/* Quantity and Buttons */}
          <div
            style={{
              display: 'flex',
              gap: 16,
              marginBottom: 40,
              flexWrap: 'wrap'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                background: 'var(--bg3)',
                borderRadius: 10,
                border: '1px solid var(--glass-border)'
              }}
            >
              <button
                disabled={qty <= 1}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text)',
                  padding: '0 16px',
                  fontSize: '1.5rem',
                  cursor: 'pointer'
                }}
                onClick={() => setQty(q => Math.max(1, q - 1))}
              >
                -
              </button>

              <div
                style={{
                  width: 40,
                  textAlign: 'center',
                  fontWeight: 'bold'
                }}
              >
                {qty}
              </div>

              <button
                disabled={qty >= stock}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text)',
                  padding: '0 16px',
                  fontSize: '1.2rem',
                  cursor: 'pointer'
                }}
                onClick={() => setQty(q => Math.min(stock, q + 1))}
              >
                +
              </button>
            </div>

            <button
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              onClick={handleAddToCart}
              disabled={stock === 0}
            >
              <ShoppingCart size={20} />
              {stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>

            <button
              className={`btn-icon ${inWish ? 'active' : ''}`}
              style={{
                width: 52,
                height: 52,
                background: 'var(--bg3)',
                border: '1px solid var(--glass-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: inWish ? 'var(--secondary)' : 'var(--text-muted)',
                transition: 'var(--transition)'
              }}
              onClick={toggleWishlist}
            >
              <Heart
                size={24}
                fill={inWish ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          {/* Delivery Information */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              padding: 24,
              background: 'var(--bg2)',
              borderRadius: 'var(--card-radius)',
              border: '1px solid var(--glass-border)'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                color: 'var(--text-muted)',
                fontSize: '0.95rem'
              }}
            >
              <Truck size={20} color="var(--primary)" />
              Free shipping worldwide on orders above $100
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                color: 'var(--text-muted)',
                fontSize: '0.95rem'
              }}
            >
              <RotateCcw size={20} color="var(--primary)" />
              30 days return or refund guarantee
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                color: 'var(--text-muted)',
                fontSize: '0.95rem'
              }}
            >
              <Shield size={20} color="var(--primary)" />
              2 years full warranty coverage
            </div>
          </div>
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <div
          style={{
            marginTop: 80,
            borderTop: '1px solid var(--glass-border)',
            paddingTop: 60
          }}
        >
          <h2 className="section-title">Similar Products</h2>

          <div className="grid-4" style={{ marginTop: 32 }}>
            {similarProducts.map(item => (
              <ProductCard
                key={item._id}
                item={item}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
