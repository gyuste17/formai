import React from 'react';

export default function Footer({ onOpenCatalogModal }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={{
      backgroundColor: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      padding: '48px 0 24px 0',
      transition: 'background-color var(--transition-normal)'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '40px',
          marginBottom: '40px'
        }}>
          {/* Logo & Description */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <img
              src="/logos/formAI/1-removebg-preview.png"
              alt="FormAI"
              loading="lazy"
              decoding="async"
              style={{ height: '66px', width: 'auto', objectFit: 'contain', alignSelf: 'flex-start' }}
            />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Formación Bonificada en Digitalización para Empresas. Llevamos más de una década impulsando la productividad de equipos en toda España a través de capacitación práctica y bonificable al 100%.
            </p>
          </div>

          {/* Quick Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Cursos & Catálogo</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <a href="#cursos" className="footer-link">Excel para Empresas</a>
              <a href="#cursos" className="footer-link">Power BI Profesional</a>
              <a href="#cursos" className="footer-link">ChatGPT e Inteligencia Artificial</a>
              <a href="#cursos" className="footer-link">Copilot 365</a>
              <a href="#cursos" className="footer-link">Power Automate</a>
              <a 
                href="#catalogo" 
                onClick={(e) => {
                  if (onOpenCatalogModal) {
                    e.preventDefault();
                    onOpenCatalogModal();
                  }
                }} 
                className="footer-link" 
                style={{ color: 'var(--accent-primary)', fontWeight: '600' }}
              >
                📄 Descargar Catálogo 2026 (PDF)
              </a>
            </div>
          </div>

          {/* Blog & Guías FUNDAE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Guías & Regulación</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <a href="#ai-act" className="footer-link" style={{ fontWeight: '700', color: 'var(--accent-primary)' }}>🇪🇺 Cumplimiento AI Act (Art. 4)</a>
              <a href="/blog/" className="footer-link">📚 Blog & Guías FUNDAE</a>
              <a href="/blog/articulo-4-ai-act-formacion-ia-bonificable-fundae-2027/" className="footer-link">Art. 4 EU AI Act y FUNDAE 2027</a>
              <a href="/blog/guia-credito-fundae-2026-como-gastarlo/" className="footer-link">Cómo no perder el crédito FUNDAE</a>
              <a href="#calculadora" className="footer-link">Simulador de Crédito FUNDAE</a>
            </div>
          </div>

          {/* Legal / FUNDAE Disclosure */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>FUNDAE</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.4 }}>
              Las acciones formativas se bonifican a través del sistema de Formación Programada para Empresas (FUNDAE), regulado por la Ley 30/2015. Proyecto liderado por Guillermo Yuste (FormAI), con gestión y tramitación oficial ante la Administración Pública a través de entidad organizadora e impartidora acreditada (Full Equipe S.L.).
            </p>
          </div>
        </div>

        {/* Bottom copyright area */}
        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          fontSize: '0.85rem',
          color: 'var(--text-muted)'
        }}>
          <span>&copy; {currentYear} FormAI. Todos los derechos reservados.</span>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <a href="/politica-privacidad.html" className="footer-link">Política de Privacidad</a>
            <a href="/aviso-legal.html" className="footer-link">Aviso Legal</a>
            <a href="/politica-cookies.html" className="footer-link">Política de Cookies</a>
            <a href="#admin" className="footer-link" style={{ opacity: 0.4, fontSize: '0.85rem' }} title="Acceso Administración FormAI (Leads & Blog)">
              🔐
            </a>
          </div>
        </div>
      </div>

      <style>{`
        .footer-link:hover {
          color: var(--accent-primary);
        }
      `}</style>
    </footer>
  );
}
