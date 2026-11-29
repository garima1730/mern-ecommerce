
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { Search, Filter, X, RotateCcw } from 'lucide-react';

// Backend API
const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/products`;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(
    searchParams.get('category') || ''
  );
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');

  const [showFilters, setShowFilters] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' && window.innerWidth <= 900
  );

  const [currentPage, setCurrentPage] = useState(1);

  // Products from MongoDB
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [totalPages, setTotalPages] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);

  // Responsive screen detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 900);
    };

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keep category synchronized with URL
  useEffect(() => {
    const urlCategory = searchParams.get('category') || '';
    setCategory(urlCategory);
  }, [searchParams]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, minPrice, maxPrice, sort]);

  // Fetch products from MongoDB
  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const params = new URLSearchParams();

        params.set('pageNumber', currentPage);
        params.set('sort', sort);

        if (search.trim()) {
          params.set('keyword', search.trim());
        }

        if (category) {
          params.set('category', category);
        }

        if (minPrice !== '') {
          params.set('minPrice', minPrice);
        }

        if (maxPrice !== '') {
          params.set('maxPrice', maxPrice);
        }

        const response = await fetch(
          `${API_URL}?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        setProducts(data.products || []);
        setCategories(data.categories || []);
        setTotalPages(data.pages || 0);
        setTotalProducts(data.total || 0);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Products fetch error:', err);
          setError(
            'Unable to load products. Please check your backend server.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [search, category, minPrice, maxPrice, sort, currentPage]);

  // Reset all filters
  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setCurrentPage(1);
    setSearchParams({});
  };

  // Handle category change
  const handleCategoryChange = (value) => {
    setCategory(value);
    setCurrentPage(1);

    if (value) {
      setSearchParams({ category: value });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="section container fade-in">

      {/* Page Header */}
      <div className="page-header">
        <h1>Explore Products</h1>
        <p>Discover premium electronics, wearables and accessories.</p>
      </div>

      {/* Search and Sorting */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          marginBottom: 32,
          flexWrap: 'wrap'
        }}
      >

        {/* Search */}
        <div
          style={{
            flex: 1,
            minWidth: 220,
            position: 'relative'
          }}
        >
          <Search
            size={18}
            style={{
              position: 'absolute',
              top: 14,
              left: 16,
              color: 'var(--text-dim)'
            }}
          />

          <input
            type="search"
            className="input"
            placeholder="Search products or brands..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 46 }}
          />
        </div>

        {/* Sorting */}
        <select
          className="select"
          style={{ width: 'auto', minWidth: 160 }}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>

        {/* Filter Button */}
        <button
          className="btn btn-secondary"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={18} />
          Filters
        </button>
      </div>

      {/* Main Content */}
      <div
        style={{
          display: 'flex',
          gap: 32,
          alignItems: 'flex-start'
        }}
      >

        {/* Filter Sidebar */}
        {(!isMobile || showFilters) && (
          <div
            className="filter-panel"
            style={{
              position: isMobile ? 'fixed' : 'sticky',
              top: isMobile ? 0 : 90,
              left: isMobile ? 0 : 'auto',
              height: isMobile ? '100vh' : 'auto',
              width: isMobile ? '85%' : 260,
              maxWidth: isMobile ? 340 : 'none',
              flexShrink: 0,
              zIndex: isMobile ? 1000 : 1,
              overflowY: 'auto',
              background: 'var(--bg2)',
              padding: 24
            }}
          >

            {/* Mobile Close Button */}
            {isMobile && (
              <button
                onClick={() => setShowFilters(false)}
                className="btn btn-outline"
                style={{ marginBottom: 20 }}
              >
                <X size={18} /> Close Filters
              </button>
            )}

            <h3 className="filter-title">Filters</h3>

            {/* Category Filter */}
            <div className="filter-group">
              <div className="filter-group-label">Category</div>

              <select
                className="select"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                <option value="">All Categories</option>

                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Minimum Price */}
            <div className="filter-group">
              <div className="filter-group-label">Minimum Price</div>

              <input
                type="number"
                min="0"
                className="input"
                placeholder="Minimum price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            {/* Maximum Price */}
            <div className="filter-group">
              <div className="filter-group-label">Maximum Price</div>

              <input
                type="number"
                min="0"
                className="input"
                placeholder="Maximum price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            {/* Invalid Price Range */}
            {minPrice !== '' &&
              maxPrice !== '' &&
              Number(minPrice) > Number(maxPrice) && (
                <p style={{ color: 'var(--secondary)', fontSize: 13 }}>
                  Minimum price cannot exceed maximum price.
                </p>
              )}

            {/* Reset Filters */}
            <button
              className="btn btn-outline"
              style={{
                width: '100%',
                justifyContent: 'center',
                marginTop: 15
              }}
              onClick={resetFilters}
            >
              <RotateCcw size={16} /> Reset Filters
            </button>
          </div>
        )}

        {/* Products Section */}
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Product Count */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 24,
              color: 'var(--text-muted)',
              flexWrap: 'wrap',
              gap: 10
            }}
          >
            <span>
              Showing {products.length} of {totalProducts} products
            </span>

            {category && (
              <button
                className="btn btn-outline"
                onClick={() => handleCategoryChange('')}
              >
                Clear Category <X size={15} />
              </button>
            )}
          </div>

          {/* Loading */}
          {loading ? (
            <div
              className="card"
              style={{ padding: 40, textAlign: 'center' }}
            >
              Loading products...
            </div>
          ) : error ? (

            /* Error */
            <div
              className="card"
              style={{
                padding: 40,
                textAlign: 'center',
                color: 'var(--secondary)'
              }}
            >
              {error}
              <br />

              <button
                className="btn btn-primary"
                style={{ marginTop: 20 }}
                onClick={() => setCurrentPage(1)}
              >
                Try Again
              </button>
            </div>

          ) : minPrice !== '' &&
            maxPrice !== '' &&
            Number(minPrice) > Number(maxPrice) ? (

            /* Invalid Price Range */
            <div
              className="card"
              style={{ padding: 40, textAlign: 'center' }}
            >
              Please enter a valid price range.
            </div>

          ) : products.length === 0 ? (

            /* No Products */
            <div
              style={{
                padding: 60,
                textAlign: 'center',
                background: 'var(--bg2)',
                borderRadius: 'var(--card-radius)',
                border: '1px solid var(--glass-border)'
              }}
            >
              <Search size={40} color="var(--text-dim)" />

              <h3 style={{ margin: '16px 0 12px' }}>
                No products found
              </h3>

              <p style={{ color: 'var(--text-muted)' }}>
                Try changing your search or filters.
              </p>

              <button
                className="btn btn-primary"
                style={{ marginTop: 20 }}
                onClick={resetFilters}
              >
                Clear All Filters
              </button>
            </div>

          ) : (

            <>
              {/* Product Grid */}
              <div className="grid-3">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    item={product}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 12,
                    marginTop: 40,
                    flexWrap: 'wrap'
                  }}
                >
                  <button
                    className="btn btn-secondary"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                  >
                    Previous
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, i) => i + 1
                  ).map((page) => (
                    <button
                      key={page}
                      className={
                        currentPage === page
                          ? 'btn btn-primary'
                          : 'btn btn-secondary'
                      }
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    className="btn btn-secondary"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Backdrop */}
      {isMobile && showFilters && (
        <div
          onClick={() => setShowFilters(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            zIndex: 999
          }}
        />
      )}
    </div>
  );
}
