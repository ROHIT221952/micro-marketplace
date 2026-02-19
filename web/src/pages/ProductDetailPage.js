import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct, addFavorite, removeFavorite } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user, favorites, toggleFavorite } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favLoading, setFavLoading] = useState(false);
  const [heartAnim, setHeartAnim] = useState(false);
  const isFav = favorites.includes(id);

  useEffect(() => {
    getProduct(id)
      .then(res => setProduct(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleFavorite = async () => {
    if (!user || favLoading) return;
    setFavLoading(true);
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 600);
    try {
      if (isFav) await removeFavorite(id);
      else await addFavorite(id);
      toggleFavorite(id);
    } catch (err) { console.error(err); }
    finally { setFavLoading(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!product) return (
    <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--text-muted)' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
      <div style={{ fontFamily: 'Syne', fontSize: 24, marginBottom: 8 }}>Product not found</div>
      <Link to="/" style={{ color: 'var(--accent-light)' }}>← Back to marketplace</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px', animation: 'fadeInUp 0.5s ease forwards' }}>
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32, textDecoration: 'none', transition: 'color 0.2s' }}>
        ← Back to products
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
        {/* Image */}
        <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', background: 'var(--bg-card)', border: '1px solid var(--border)', aspectRatio: '4/3' }}>
          <img
            src={product.image}
            alt={product.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=500'}
          />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(10,10,15,0.4) 0%, transparent 50%)',
          }} />
          <div style={{
            position: 'absolute', top: 16, left: 16,
            padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
            background: 'rgba(10,10,15,0.7)', color: 'var(--accent-light)',
            backdropFilter: 'blur(10px)', border: '1px solid rgba(124,109,250,0.3)',
            textTransform: 'uppercase', letterSpacing: '0.5px',
          }}>
            {product.category}
          </div>
        </div>

        {/* Info */}
        <div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 36, fontWeight: 800, lineHeight: 1.2, marginBottom: 16, color: 'var(--text-primary)' }}>
            {product.title}
          </h1>

          <div style={{
            fontSize: 48, fontWeight: 800, fontFamily: 'Syne',
            background: 'linear-gradient(135deg, #7c6dfa, #a89dff)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            marginBottom: 24,
          }}>
            ${product.price.toFixed(2)}
          </div>

          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 16, marginBottom: 32 }}>
            {product.description}
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {user ? (
              <button
                onClick={handleFavorite}
                disabled={favLoading}
                style={{
                  flex: 1,
                  minWidth: 200,
                  padding: '16px 24px',
                  borderRadius: 14,
                  fontSize: 16,
                  fontWeight: 700,
                  fontFamily: 'Syne',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  animation: heartAnim ? 'heartBeat 0.6s ease' : 'none',
                  background: isFav
                    ? 'linear-gradient(135deg, #f87171, #ef4444)'
                    : 'linear-gradient(135deg, var(--accent), #6c5ce7)',
                  color: '#fff',
                  border: 'none',
                }}
              >
                {isFav ? '❤️ Saved to Favorites' : '🤍 Add to Favorites'}
              </button>
            ) : (
              <Link to="/login" style={{
                flex: 1, minWidth: 200, padding: '16px 24px', borderRadius: 14,
                fontSize: 16, fontWeight: 700, fontFamily: 'Syne',
                background: 'linear-gradient(135deg, var(--accent), #6c5ce7)',
                color: '#fff', textAlign: 'center', textDecoration: 'none', display: 'block',
              }}>
                Login to Save →
              </Link>
            )}
          </div>

          <div style={{ marginTop: 32, padding: 20, background: 'var(--bg-elevated)', borderRadius: 14, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12, fontWeight: 600 }}>
              Product Details
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {[
                ['Category', product.category],
                ['Listed', new Date(product.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes heartBeat {
          0% { transform: scale(1); } 25% { transform: scale(1.15); }
          50% { transform: scale(1); } 75% { transform: scale(1.08); } 100% { transform: scale(1); }
        }
        @media (max-width: 768px) {
          .detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
