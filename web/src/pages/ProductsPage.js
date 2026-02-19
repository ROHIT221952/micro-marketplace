import React, { useState, useEffect, useCallback } from 'react';
import { getProducts } from '../services/api';
import ProductCard from '../components/ProductCard';

const s = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '40px 24px' },
  hero: {
    textAlign: 'center',
    marginBottom: 48,
    animation: 'fadeInUp 0.6s ease forwards',
  },
  heroTitle: {
    fontFamily: 'Syne, sans-serif',
    fontSize: 'clamp(36px, 5vw, 64px)',
    fontWeight: 800,
    lineHeight: 1.1,
    marginBottom: 16,
    background: 'linear-gradient(135deg, #f0eeff 0%, #a89dff 50%, #7c6dfa 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroSub: { color: 'var(--text-secondary)', fontSize: 18, maxWidth: 480, margin: '0 auto 36px' },
  searchWrap: {
    position: 'relative',
    maxWidth: 560,
    margin: '0 auto',
  },
  searchIcon: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    fontSize: 18,
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    padding: '14px 20px 14px 48px',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 50,
    color: 'var(--text-primary)',
    fontSize: 15,
    outline: 'none',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 24,
    marginBottom: 48,
  },
  paginationWrap: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 },
  pageBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
    fontSize: 14,
    fontWeight: 600,
  },
  meta: {
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontSize: 13,
    marginBottom: 24,
  },
  empty: {
    textAlign: 'center',
    padding: '80px 20px',
    color: 'var(--text-muted)',
  },
  spinner: {
    display: 'flex',
    justifyContent: 'center',
    padding: '80px 0',
  },
};

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchFocused, setSearchFocused] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProducts({ search, page, limit: 9 });
      setProducts(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  useEffect(() => { setPage(1); }, [search]);

  const pages = Array.from({ length: pagination.pages || 1 }, (_, i) => i + 1);

  return (
    <div style={s.page}>
      <div style={s.hero}>
        <h1 style={s.heroTitle}>Discover Amazing<br />Products</h1>
        <p style={s.heroSub}>Curated marketplace for the finest goods, handpicked just for you.</p>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}>🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            style={{
              ...s.searchInput,
              borderColor: searchFocused ? 'var(--accent)' : 'var(--border)',
              boxShadow: searchFocused ? '0 0 0 3px var(--accent-glow)' : 'none',
            }}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </div>
      </div>

      {pagination.total > 0 && (
        <div style={s.meta}>
          Showing {products.length} of {pagination.total} products
          {search && ` for "${search}"`}
        </div>
      )}

      {loading ? (
        <div style={s.spinner}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            border: '3px solid var(--border)',
            borderTopColor: 'var(--accent)',
            animation: 'spin 0.8s linear infinite',
          }} />
        </div>
      ) : products.length === 0 ? (
        <div style={s.empty}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <div style={{ fontFamily: 'Syne', fontSize: 20, marginBottom: 8, color: 'var(--text-secondary)' }}>No products found</div>
          <div style={{ fontSize: 14 }}>Try a different search term</div>
        </div>
      ) : (
        <div style={s.grid}>
          {products.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div style={s.paginationWrap}>
          <button
            style={{ ...s.pageBtn, opacity: !pagination.hasPrev ? 0.4 : 1 }}
            onClick={() => setPage(p => p - 1)}
            disabled={!pagination.hasPrev}
          >←</button>

          {pages.map(p => (
            <button
              key={p}
              style={{
                ...s.pageBtn,
                background: p === page ? 'var(--accent)' : 'var(--bg-card)',
                color: p === page ? '#fff' : 'var(--text-secondary)',
                borderColor: p === page ? 'var(--accent)' : 'var(--border)',
              }}
              onClick={() => setPage(p)}
            >{p}</button>
          ))}

          <button
            style={{ ...s.pageBtn, opacity: !pagination.hasNext ? 0.4 : 1 }}
            onClick={() => setPage(p => p + 1)}
            disabled={!pagination.hasNext}
          >→</button>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes heartBeat {
          0% { transform: scale(1); }
          25% { transform: scale(1.3); }
          50% { transform: scale(1); }
          75% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
