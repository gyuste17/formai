import React, { useState, useEffect } from 'react';
import { 
  Calendar, Clock, ArrowLeft, Sparkles, 
  HelpCircle, ChevronDown, ChevronUp, ArrowRight
} from 'lucide-react';
import { blogPosts } from '../data/blogPosts';

export default function BlogPage({ initialSlug, onBackToHome, onNavigateToContact }) {
  const [selectedSlug, setSelectedSlug] = useState(initialSlug || null);
  
  // Solo se activa el modo editor si el usuario ha iniciado sesión con la contraseña en el CRM / Admin
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      sessionStorage.getItem('formai_crm_auth') === 'true' || 
      localStorage.getItem('formai_crm_remember') === 'true'
    );
  });
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  useEffect(() => {
    const checkAuth = () => {
      if (typeof window !== 'undefined') {
        const auth = sessionStorage.getItem('formai_crm_auth') === 'true' || 
                     localStorage.getItem('formai_crm_remember') === 'true';
        setIsAuthenticated(auth);
      }
    };
    checkAuth();

    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#blog/')) {
        const slug = hash.replace('#blog/', '');
        setSelectedSlug(slug);
      } else if (hash === '#blog' || hash === '#blog-admin') {
        setSelectedSlug(null);
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Los usuarios públicos SOLO ven los artículos con status: 'published'
  // Los administradores autenticados ven todos (publicados + borradores)
  const visiblePosts = isAuthenticated 
    ? blogPosts 
    : blogPosts.filter(p => p.status === 'published');

  const currentPost = selectedSlug 
    ? blogPosts.find(p => p.slug === selectedSlug) 
    : null;

  const isCurrentPostDraftAndUnauth = currentPost && currentPost.status === 'draft' && !isAuthenticated;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedSlug]);

  if (isCurrentPostDraftAndUnauth) {
    return (
      <div className="container" style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center', padding: '40px 20px' }}>
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: '20px',
          padding: '40px 30px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-md)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔒</div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', marginBottom: '12px' }}>Contenido no publicado</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '24px' }}>
            Este artículo se encuentra actualmente en fase de borrador y estará disponible públicamente en las próximas semanas.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                setSelectedSlug(null);
                window.location.hash = '#blog';
              }}
              className="btn-primary"
              style={{ padding: '10px 20px', fontSize: '0.9rem', cursor: 'pointer' }}
            >
              Ver Guías Disponibles
            </button>
            <a
              href="#admin"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 18px',
                borderRadius: 'var(--border-radius-full)',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-muted)',
                fontSize: '0.85rem',
                textDecoration: 'none'
              }}
            >
              Identificarse como Admin
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (currentPost) {
    return (
      <div className="blog-article-view animate-fade-in" style={{ padding: '40px 0 80px 0', minHeight: '80vh' }}>
        <div className="container" style={{ maxWidth: '840px', margin: '0 auto' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <button
              onClick={() => {
                setSelectedSlug(null);
                window.location.hash = '#blog';
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'none',
                border: 'none',
                color: 'var(--accent-primary)',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '0.95rem',
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--bg-secondary)'
              }}
            >
              <ArrowLeft size={18} />
              Volver a todas las Guías
            </button>

            {isAuthenticated && (
              <span style={{ 
                fontSize: '0.75rem', 
                backgroundColor: currentPost.status === 'published' ? '#059669' : '#d97706',
                color: '#ffffff',
                padding: '4px 10px',
                borderRadius: '12px',
                fontWeight: '700'
              }}>
                {currentPost.status === 'published' ? '● Publicado' : `⏳ Borrador Privado (${currentPost.scheduledWeek || 'Programado'})`}
              </span>
            )}
          </div>

          <header style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
              <span style={{
                backgroundColor: currentPost.categoryColor + '20',
                color: currentPost.categoryColor,
                fontWeight: '700',
                fontSize: '0.85rem',
                padding: '4px 12px',
                borderRadius: '16px'
              }}>
                {currentPost.category}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <Calendar size={14} />
                {currentPost.publishedAt}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <Clock size={14} />
                {currentPost.readTime}
              </span>
            </div>

            <h1 style={{
              fontSize: 'calc(1.8rem + 1vw)',
              fontWeight: '800',
              lineHeight: 1.25,
              color: 'var(--text-primary)',
              marginBottom: '20px'
            }}>
              {currentPost.title}
            </h1>

            <p style={{
              fontSize: '1.15rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              borderLeft: '4px solid var(--accent-primary)',
              paddingLeft: '16px',
              margin: '20px 0'
            }}>
              {currentPost.excerpt}
            </p>
          </header>

          <div style={{ marginBottom: '36px', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
            <img 
              src={currentPost.coverImage} 
              alt={currentPost.title} 
              style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', display: 'block' }} 
            />
          </div>

          <div style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '2px solid var(--accent-primary)',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '40px',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--accent-primary)', fontWeight: '700', fontSize: '0.95rem' }}>
              <Sparkles size={18} />
              <span>Resumen Ejecutivo (TL;DR para Responsables de RRHH)</span>
            </div>
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.7, fontSize: '1rem', margin: 0 }}>
              {currentPost.tldr}
            </p>
          </div>

          <article className="blog-content-body" style={{ color: 'var(--text-primary)', lineHeight: 1.8, fontSize: '1.05rem' }} dangerouslySetInnerHTML={{ __html: currentPost.contentHtml || '' }} />

          {currentPost.faqs && currentPost.faqs.length > 0 && (
            <section style={{ marginTop: '48px', paddingTop: '32px', borderTop: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                <HelpCircle size={22} style={{ color: 'var(--accent-primary)' }} />
                <h3 style={{ fontSize: '1.3rem', fontWeight: '700', margin: 0 }}>Preguntas Frecuentes</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {currentPost.faqs.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div
                      key={index}
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        borderRadius: '12px',
                        border: '1px solid var(--border-color)',
                        overflow: 'hidden'
                      }}
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                        style={{
                          width: '100%',
                          padding: '16px 20px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '1rem',
                          color: 'var(--text-primary)'
                        }}
                      >
                        <span>{faq.question}</span>
                        {isOpen ? <ChevronUp size={18} style={{ color: 'var(--accent-primary)' }} /> : <ChevronDown size={18} />}
                      </button>

                      {isOpen && (
                        <div style={{ padding: '0 20px 16px 20px', color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <div style={{
            marginTop: '48px',
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-ai) 100%)',
            color: '#ffffff',
            borderRadius: '20px',
            padding: '36px 32px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: '800', marginBottom: '12px' }}>
              ¿Quieres saber cuánto crédito FUNDAE tiene tu empresa hoy?
            </h3>
            <p style={{ maxWidth: '600px', margin: '0 auto 24px auto', opacity: 0.95, fontSize: '1.05rem', lineHeight: 1.6 }}>
              En FormAI consultamos el saldo oficial de tu empresa en 24h sin ningún coste ni compromiso, y te asesoramos sobre los mejores cursos de IA y Digitalización para tu equipo.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <a
                href="#calculadora"
                onClick={() => {
                  if (onBackToHome) onBackToHome();
                }}
                style={{
                  backgroundColor: '#ffffff',
                  color: 'var(--accent-primary)',
                  padding: '12px 28px',
                  borderRadius: 'var(--border-radius-full)',
                  fontWeight: '700',
                  fontSize: '1rem',
                  textDecoration: 'none',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                Calcular Crédito en el Simulador
              </a>
              <a
                href="#contacto"
                onClick={() => {
                  if (onNavigateToContact) onNavigateToContact();
                }}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#ffffff',
                  border: '2px solid #ffffff',
                  padding: '12px 28px',
                  borderRadius: 'var(--border-radius-full)',
                  fontWeight: '700',
                  fontSize: '1rem',
                  textDecoration: 'none'
                }}
              >
                Contactar con un Especialista
              </a>
            </div>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="blog-list-view" style={{ padding: '48px 0 80px 0', minHeight: '80vh' }}>
      <div className="container">
        
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span className="badge badge-primary" style={{ marginBottom: '16px' }}>Guías y Artículos Especializados</span>
          <h1 style={{ fontSize: 'calc(2rem + 1vw)', fontWeight: '800', marginBottom: '16px' }}>
            Aprende a <span className="gradient-text">aprovechar FUNDAE</span> e Inteligencia Artificial
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '650px', margin: '0 auto', fontSize: '1.1rem', lineHeight: 1.6 }}>
            Guías técnicas, cálculos de crédito, comparativas de normativas y casos prácticos reales para directores de RRHH y responsables de formación.
          </p>

          {isAuthenticated && (
            <div style={{ marginTop: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', backgroundColor: 'rgba(37, 99, 235, 0.1)', border: '1px solid rgba(37, 99, 235, 0.3)', borderRadius: '20px', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--accent-primary)', fontWeight: '700' }}>
                🔐 Sesión Administrador Activa:
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                Viendo {blogPosts.filter(p => p.status === 'published').length} artículos publicados y {blogPosts.filter(p => p.status === 'draft').length} borradores.
              </span>
              <a 
                href="#admin" 
                style={{ marginLeft: '6px', color: 'var(--accent-primary)', fontWeight: '700', textDecoration: 'underline' }}
              >
                Ir al Panel de Control
              </a>
            </div>
          )}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '32px'
        }}>
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="glass-card"
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
                <img
                  src={post.coverImage}
                  alt={post.title}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  backgroundColor: post.categoryColor,
                  color: '#ffffff',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }}>
                  {post.category}
                </span>

                {post.status === 'draft' && (
                  <span style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    backgroundColor: '#d97706',
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    padding: '4px 10px',
                    borderRadius: '12px'
                  }}>
                    ⏳ {post.scheduledWeek}
                  </span>
                )}
              </div>

              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', gap: '12px', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '12px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={13} />
                      {post.publishedAt}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={13} />
                      {post.readTime}
                    </span>
                  </div>

                  <h2 style={{
                    fontSize: '1.25rem',
                    fontWeight: '700',
                    lineHeight: 1.4,
                    color: 'var(--text-primary)',
                    marginBottom: '12px'
                  }}>
                    {post.title}
                  </h2>

                  <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.92rem',
                    lineHeight: 1.6,
                    marginBottom: '20px'
                  }}>
                    {post.excerpt}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSelectedSlug(post.slug);
                    window.location.hash = '#blog/' + post.slug;
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '12px',
                    borderRadius: 'var(--border-radius-sm)',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--accent-primary)',
                    fontWeight: '700',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                  className="read-article-btn"
                >
                  <span>Leer Guía Completa</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>

      </div>

      <style>{`
        .blog-content-body h2 {
          font-size: 1.45rem;
          font-weight: 800;
          margin-top: 36px;
          margin-bottom: 16px;
          color: var(--text-primary);
        }
        .blog-content-body p {
          margin-bottom: 18px;
        }
        .blog-content-body ul {
          padding-left: 22px;
          margin-bottom: 18px;
        }
        .blog-content-body li {
          margin-bottom: 8px;
        }
        .blog-content-body .table-wrap {
          overflow-x: auto;
          margin: 24px 0;
          border-radius: 12px;
          border: 1px solid var(--border-color);
        }
        .blog-content-body table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.95rem;
        }
        .blog-content-body th, .blog-content-body td {
          padding: 12px 16px;
          border-bottom: 1px solid var(--border-color);
        }
        .blog-content-body thead tr {
          background-color: var(--bg-secondary);
        }
        .blog-content-body .alert-box {
          background-color: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 12px;
          padding: 18px 20px;
          margin: 28px 0;
        }
        .blog-content-body .case-box {
          background-color: var(--bg-secondary);
          border-left: 4px solid #10b981;
          border-radius: 0 12px 12px 0;
          padding: 22px;
          margin: 32px 0;
        }
        .blog-content-body .case-box h3 {
          color: #10b981;
          margin: 0 0 12px 0;
          font-size: 1.2rem;
        }
        .blog-content-body .article-figure {
          margin: 32px 0;
        }
        .blog-content-body .article-figure img {
          width: 100%;
          height: 280px;
          object-fit: cover;
          border-radius: 12px;
          display: block;
        }
        .blog-content-body .article-figure figcaption {
          display: block;
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-top: 8px;
          text-align: center;
        }
        .external-source-link {
          color: var(--accent-primary);
          text-decoration: underline;
          font-weight: 600;
        }
        .external-source-link:hover {
          color: var(--accent-hover);
        }
        .read-article-btn:hover {
          background-color: var(--accent-primary) !important;
          color: #ffffff !important;
          border-color: var(--accent-primary) !important;
        }
      `}</style>
    </div>
  );
}
