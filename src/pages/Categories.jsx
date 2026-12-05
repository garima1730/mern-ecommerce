
import { Link } from 'react-router-dom';
import { mockCategories } from '../mockData';

export default function Categories() {
  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Explore Categories</h1>

        <p className="section-sub">
          Discover products across our collections.
        </p>

        <div className="grid-4">
          {mockCategories.map((cat) => (
            <Link
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              key={cat._id}
              className="card"
              style={{
                overflow: 'hidden',
                display: 'block',
                position: 'relative',
                height: 220,
                textDecoration: 'none'
              }}
            >
              <img
                src={cat.image}
                alt={cat.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(to top, rgba(13,15,26,0.9), transparent)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: 24
                }}
              >
                <h3>{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
