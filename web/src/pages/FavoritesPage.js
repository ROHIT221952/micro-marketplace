import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFavorites } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFavorites()
      .then(res => setFavorites(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 40, animation: 'fadeInUp 0.5s ease forwards' }}>
        <h1 style={{
          fontFamily: 'Syne', fontSize: 48, fontWeight: 800,
          background: 'linear-gradient(135deg, #f0eeff, #f87171)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: 8,
        }}>
          ❤️ Your Favorites
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>
          {favorites.length} saved {favorites.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
        </div>
      ) : favorites.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', animation: 'fadeInUp 0.5s ease forwards' }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>🤍</div>
          <h2 style={{ fontFamily: 'Syne', fontSize: 28, marginBottom: 12, color: 'var(--text-secondary)' }}>
            No favorites yet
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: 16 }}>
            Start browsing and save products you love
          </p>
          <Link to="/" style={{
            display: 'inline-block', padding: '14px 32px', borderRadius: 12,
            background: 'linear-gradient(135deg, var(--accent), #6c5ce7)',
            color: '#fff', fontWeight: 700, fontFamily: 'Syne', fontSize: 15,
            textDecoration: 'none',
          }}>
            Browse Products →
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
          {favorites.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))}
        </div>
      )}

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes heartBeat {
          0% { transform: scale(1); } 25% { transform: scale(1.3); }
          50% { transform: scale(1); } 75% { transform: scale(1.15); } 100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
