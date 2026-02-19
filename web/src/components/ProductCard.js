import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { addFavorite, removeFavorite } from '../services/api';

const styles = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
    cursor: 'pointer',
    animation: 'fadeInUp 0.5s ease forwards',
    opacity: 0,
  },
  imgWrapper: {
    position: 'relative',
    overflow: 'hidden',
    aspectRatio: '4/3',
    background: 'var(--bg-elevated)',
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.5s ease',
  },
  favBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    cursor: 'pointer',
    fontSize: 16,
    transition: 'all 0.2s ease',
    backdropFilter: 'blur(10px)',
  },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    padding: '4px 10px',
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    background: 'rgba(10,10,15,0.7)',
    color: 'var(--accent-light)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(124,109,250,0.3)',
  },
  body: {
    padding: '16px',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700,
    fontSize: 16,
    color: 'var(--text-primary)',
    marginBottom: 6,
    lineHeight: 1.3,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  desc: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    marginBottom: 12,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize: 22,
    background: 'linear-gradient(135deg, #7c6dfa, #a89dff)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  viewBtn: {
    padding: '8px 16px',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
};

export default function ProductCard({ product, index = 0 }) {
  const { user, favorites, toggleFavorite } = useAuth();
  const [isAnimatingHeart, setIsAnimatingHeart] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isFav = favorites.includes(product._id);

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;

    setIsAnimatingHeart(true);
    setTimeout(() => setIsAnimatingHeart(false), 600);

    try {
      if (isFav) {
        await removeFavorite(product._id);
      } else {
        await addFavorite(product._id);
      }
      toggleFavorite(product._id);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Link
      to={`/products/${product._id}`}
      style={{
        ...styles.card,
        animationDelay: `${index * 0.08}s`,
        transform: hovered ? 'translateY(-6px)' : 'none',
        boxShadow: hovered ? '0 20px 60px rgba(0,0,0,0.5), 0 0 40px var(--accent-glow)' : '0 4px 20px rgba(0,0,0,0.3)',
        borderColor: hovered ? 'rgba(124,109,250,0.3)' : 'var(--border)',
        display: 'block',
        textDecoration: 'none',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={styles.imgWrapper}>
        <img
          src={product.image}
          alt={product.title}
          style={{ ...styles.img, transform: hovered ? 'scale(1.08)' : 'scale(1)' }}
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=500'; }}
        />
        <div style={styles.badge}>{product.category}</div>
        {user && (
          <button
            onClick={handleFavorite}
            style={{
              ...styles.favBtn,
              background: isFav ? 'rgba(248, 113, 113, 0.2)' : 'rgba(10,10,15,0.6)',
              animation: isAnimatingHeart ? 'heartBeat 0.6s ease' : 'none',
              fontSize: 16,
            }}
            title={isFav ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isFav ? '❤️' : '🤍'}
          </button>
        )}
      </div>
      <div style={styles.body}>
        <div style={styles.title}>{product.title}</div>
        <div style={styles.desc}>{product.description}</div>
        <div style={styles.footer}>
          <div style={styles.price}>${product.price.toFixed(2)}</div>
          <button
            style={{
              ...styles.viewBtn,
              borderColor: hovered ? 'var(--accent)' : 'var(--border)',
              color: hovered ? 'var(--accent-light)' : 'var(--text-secondary)',
            }}
          >
            View →
          </button>
        </div>
      </div>
    </Link>
  );
}
