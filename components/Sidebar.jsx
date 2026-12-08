
import '../styles/Sidebar.css';

function Sidebar({ isOpen, onToggle, currentPage, onNavigate }) {
  return (
    <>
      <button
        type="button"
        className="sidebar-open-button"
        onClick={onToggle}
        aria-label="Buka sidebar"
        aria-expanded={isOpen}
        style={{ display: isOpen ? 'none' : 'grid' }}
      >
        ☰
      </button>

      {isOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={onToggle}
          aria-label="Tutup sidebar"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-header">
          <a
            href="#"
            className="sidebar-brand"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('dashboard');
            }}
          >
            <span className="brand-mark">K</span>

            <span className="brand-copy">
              <span className="brand-name">
                Kraepelin<span className="brand-period">.</span>
              </span>
              <span className="brand-caption">TEST PLATFORM</span>
            </span>
          </a>

          <button
            type="button"
            className="sidebar-toggle"
            onClick={onToggle}
            aria-label="Perkecil sidebar"
            aria-expanded="true"
          >
            <span>‹</span>
          </button>
        </div>

        <nav className="sidebar-menu" aria-label="Navigasi utama">
          <p className="menu-label">MENU UTAMA</p>

          <button
            type="button"
            className={`menu-item ${currentPage === 'dashboard' ? 'active' : ''}`}
            onClick={() => onNavigate('dashboard')}
            aria-current={currentPage === 'dashboard' ? 'page' : undefined}
          >
            <span className="menu-icon">▦</span>
            <span className="menu-text">Dashboard</span>
          </button>

          <p className="menu-label menu-label-secondary">LAINNYA</p>

          <button
            type="button"
            className={`menu-item ${currentPage === 'history' ? 'active' : ''}`}
            onClick={() => onNavigate('history')}
            aria-current={currentPage === 'history' ? 'page' : undefined}
          >
            <span className="menu-icon">◷</span>
            <span className="menu-text">Riwayat Tes</span>
          </button>

          <button
            type="button"
            className={`menu-item ${currentPage === 'settings' ? 'active' : ''}`}
            onClick={() => onNavigate('settings')}
            aria-current={currentPage === 'settings' ? 'page' : undefined}
          >
            <span className="menu-icon">⚙</span>
            <span className="menu-text">Pengaturan</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          <span className="footer-text">Version 1.0.0</span>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
