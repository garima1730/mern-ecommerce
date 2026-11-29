
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      toast.error('Please enter your email address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);

    // Newsletter backend is not connected yet.
    // This validates the email but does not save subscriptions.
    toast.success('Email validated! Newsletter subscription service is not connected yet.');

    setEmail('');
    setSubmitting(false);
  };

  const quickLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: 'Categories', path: '/categories' },
    { name: 'Contact', path: '/contact' }
  ];

  const supportLinks = [
    { name: 'FAQ', path: '/contact' },
    { name: 'Shipping Info', path: '/contact' },
    { name: 'Returns', path: '/contact' },
    { name: 'Store Policy', path: '/contact' }
  ];

  const linkStyle = {
    color: 'var(--text-muted)',
    textDecoration: 'none',
    fontSize: '0.9rem',
    transition: 'color 0.2s ease'
  };

  return (
    <footer
      style={{
        background: 'var(--bg2)',
        padding: '55px 24px 24px',
        marginTop: 60,
        borderTop: '1px solid var(--glass-border)'
      }}
    >
      <div
        className="container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 40
        }}
      >
        {/* Brand */}
        <div>
          <Link
            to="/"
            style={{
              textDecoration: 'none',
              display: 'inline-block',
              marginBottom: 18
            }}
          >
            <h2 className="navbar-brand">
              <span className="gradient-text">E-Shop</span>
            </h2>
          </Link>

          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
            The best place to buy premium products with fast delivery.
            Discover quality electronics, wearables and accessories.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ marginBottom: 20 }}>Quick Links</h4>

          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 13
            }}
          >
            {quickLinks.map((link) => (
              <li key={link.name}>
                <Link
                  to={link.path}
                  style={linkStyle}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 style={{ marginBottom: 20 }}>Support</h4>

          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 13
            }}
          >
            {supportLinks.map((link) => (
              <li key={link.name}>
                <Link
                  to={link.path}
                  style={linkStyle}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 style={{ marginBottom: 20 }}>Newsletter</h4>

          <p
            style={{
              color: 'var(--text-muted)',
              marginBottom: 16,
              lineHeight: 1.7
            }}
          >
            Subscribe for future updates, new products and discounts.
          </p>

          <form
            onSubmit={handleSubscribe}
            style={{
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap'
            }}
          >
            <input
              type="email"
              className="input"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Newsletter email address"
              required
              style={{ flex: 1, minWidth: 130 }}
            />

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              <Send size={15} />
              Subscribe
            </button>
          </form>

          <p
            style={{
              color: 'var(--text-dim)',
              fontSize: '0.75rem',
              marginTop: 12
            }}
          >
            Stay updated with E-Shop.
          </p>
        </div>
      </div>

      {/* Copyright */}
      <div
        className="container"
        style={{
          textAlign: 'center',
          marginTop: 45,
          paddingTop: 22,
          borderTop: '1px solid var(--glass-border)',
          color: 'var(--text-dim)',
          fontSize: '0.85rem'
        }}
      >
        &copy; {new Date().getFullYear()} E-Shop Platform.
        All rights reserved.
      </div>
    </footer>
  );
}
