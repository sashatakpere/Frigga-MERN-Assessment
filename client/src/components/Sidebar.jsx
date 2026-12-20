import Icon from './Icon.jsx';

function Sidebar({ activeView, onChangeView, mobileOpen, onClose }) {
  const links = [
    { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
    { id: 'all', label: 'All Tasks', icon: 'tasks' },
  ];

  return (
    <>
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><Icon name="check" size={22} /></span>
          <span>Task<span className="brand-accent">Flow</span></span>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <p className="nav-caption">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map((link) => (
            <button
              key={link.id}
              className={`nav-link ${activeView === link.id ? 'nav-link--active' : ''}`}
              onClick={() => {
                onChangeView(link.id);
                onClose();
              }}
            >
              <Icon name={link.icon} size={19} />
              <span>{link.label}</span>
              {link.id === 'all' && <span className="nav-count">All</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-tip">
          <span className="tip-icon"><Icon name="spark" size={19} /></span>
          <h3>Make today count</h3>
          <p>Small steps every day lead to big results.</p>
          <div className="tip-progress"><span /></div>
          <span className="tip-footnote">You’ve got this!</span>
        </div>

        <div className="sidebar-profile">
          <div className="avatar">JD</div>
          <div className="profile-copy"><strong>Jamie Doe</strong><span>Free plan</span></div>
          <button className="icon-button profile-menu" aria-label="Profile menu"><Icon name="dots" /></button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
