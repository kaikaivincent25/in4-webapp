import { useEffect, useState } from 'react'
import { AlertCircle, BadgeCheck, BookOpen, CheckCircle2, ClipboardCheck, Compass, HelpCircle, Home, LayoutDashboard, LogOut, Menu, MessageCircle, PanelLeftClose, PanelLeftOpen, PenLine, Sparkles, UsersRound, X } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { communityAPI } from '../api/client'
import { useAuth } from '../context/auth-context'
import DevelopmentNotice from './DevelopmentNotice'
import ExpertAvatar from './ExpertAvatar'

function NavigationLink({ to, icon: Icon, children, end, onNavigate, className = '', badge = 0 }) {
  return <NavLink
    to={to}
    end={end}
    title={children}
    onClick={onNavigate}
    className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}${className ? ` ${className}` : ''}`}
  >
    <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
    <span className="sidebar-link-label">{children}{badge > 0 && <span className="sidebar-link-badge" aria-label={`${badge} unread`}>{badge > 99 ? '99+' : badge}</span>}</span>
  </NavLink>
}

function TopLink({ to, icon: Icon, children, end }) {
  return <NavLink
    to={to}
    end={end}
    title={children}
    className={({ isActive }) => `top-nav-link${isActive ? ' active' : ''}`}
  >
    <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
    <span>{children}</span>
  </NavLink>
}

export default function Layout() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [alert, setAlert] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!user) {
      return undefined
    }
    let active = true
    const refreshUnread = () => {
      communityAPI.unreadSummary()
        .then((data) => { if (active) setUnreadCount(data.unread_count || 0) })
        .catch(() => {})
    }
    refreshUnread()
    const interval = window.setInterval(refreshUnread, 15000)
    const handleUnreadRefresh = () => refreshUnread()
    window.addEventListener('in4:unread-refresh', handleUnreadRefresh)
    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('in4:unread-refresh', handleUnreadRefresh)
    }
  }, [user])

  useEffect(() => {
    const handleAlert = (event) => {
      setAlert(event.detail)
      window.clearTimeout(window.__in4AlertTimer)
      window.__in4AlertTimer = window.setTimeout(() => setAlert(null), 6500)
    }

    window.addEventListener('in4:alert', handleAlert)
    return () => {
      window.removeEventListener('in4:alert', handleAlert)
      window.clearTimeout(window.__in4AlertTimer)
    }
  }, [])

  useEffect(() => {
    if (!sidebarOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sidebarOpen])

  const closeSidebar = () => setSidebarOpen(false)

  return <DevelopmentNotice>
    <div className={`site-shell${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
    {alert && <div className={`global-alert ${alert.type === 'success' ? 'global-alert-success' : 'global-alert-error'}`} role="alert" aria-live="assertive">
      <span className="global-alert-icon">{alert.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}</span>
      <span>{alert.message}</span>
      <button type="button" onClick={() => setAlert(null)} aria-label="Dismiss alert"><X size={17} /></button>
    </div>}
    <div className="app-frame">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside id="primary-sidebar" aria-label="Primary navigation" className={`app-sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-brand-row">
          <Link to="/" className="brand" onClick={closeSidebar}><span className="brand-mark">i</span><span className="brand-word">IN4</span></Link>
          <button className="sidebar-close" type="button" onClick={closeSidebar} aria-label="Close navigation"><X size={19} /></button>
        </div>
        <div className="sidebar-intro"><Sparkles size={15} /><span>A calmer way to learn</span></div>
        <nav className="sidebar-nav" aria-label="Personal navigation">
          <div className="nav-group">
            <span className="nav-label">Your space</span>
            {user && <>
              <NavigationLink to="/dashboard" icon={LayoutDashboard} onNavigate={closeSidebar}>Dashboard</NavigationLink>
              <NavigationLink to="/messages" icon={MessageCircle} onNavigate={closeSidebar} badge={unreadCount}>Messages</NavigationLink>
              <span className="nav-label nav-label-spaced">Professional tools</span>
              <NavigationLink to="/apply-expert" icon={BadgeCheck} onNavigate={closeSidebar}>Become an expert</NavigationLink>
              <NavigationLink to="/studio" icon={PenLine} onNavigate={closeSidebar}>Expert studio</NavigationLink>
              {user.is_staff && <NavigationLink to="/staff/reviews" icon={ClipboardCheck} onNavigate={closeSidebar}>Review queue</NavigationLink>}
            </>}
          </div>
        </nav>
        <div className="sidebar-bottom">
          <Link to="/articles" className="sidebar-help" onClick={closeSidebar}><Compass size={17} /><span>Keep exploring</span></Link>
          {user
            ? <button className="sidebar-logout" type="button" onClick={logout}><LogOut size={17} /><span>Log out</span></button>
            : <Link to="/login" className="sidebar-login" onClick={closeSidebar}>Log in to your space</Link>}
        </div>
      </aside>
      {sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={closeSidebar} />}
      <div className="app-content">
        <header className="site-header">
          <div className="header-left">
            <button className="mobile-menu" type="button" onClick={() => setSidebarOpen(true)} aria-controls="primary-sidebar" aria-expanded={sidebarOpen} aria-label="Open navigation"><Menu size={21} aria-hidden="true" /></button>
            <Link to="/" className="mobile-brand"><span className="brand-mark">i</span> IN4</Link>
            <button className="sidebar-toggle" type="button" onClick={() => setSidebarCollapsed((current) => !current)} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-pressed={sidebarCollapsed} title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
              {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
          </div>
          <nav className="top-nav" aria-label="Main navigation">
            <TopLink to="/" icon={Home} end>Discover</TopLink>
            <TopLink to="/articles" icon={BookOpen}>Articles</TopLink>
            <TopLink to="/experts" icon={UsersRound}>Experts</TopLink>
          </nav>
          <div className="header-context"><span className="status-dot" />A calmer way to find what matters</div>
          <div className="header-actions">
            {user
              ? <Link to="/dashboard" className="profile-chip"><ExpertAvatar name={user.first_name || user.email || 'User'} image={user.profile_image} className="profile-chip-avatar" /><small>{user.first_name || 'My account'}</small></Link>
              : <><Link to="/login" className="button button-ghost">Sign in</Link><Link to="/register" className="button">Get started</Link></>}
          </div>
        </header>
        <main id="main-content" tabIndex="-1"><Outlet /></main>
        <footer className="site-footer">
          <div className="footer-content">
            <div className="footer-main">
              <div className="footer-brand">
                <span className="footer-logo">IN4</span>
                <p>Clear information and trusted expertise for the decisions that matter.</p>
                <div className="footer-note"><span className="footer-dot" /> Built for curious, thoughtful people</div>
              </div>
              <div className="footer-column">
                <strong>Discover</strong>
                <Link to="/articles">Articles</Link>
                <Link to="/experts">Find an expert</Link>
                <Link to="/register">Create an account</Link>
              </div>
              <div className="footer-column">
                <strong>Your space</strong>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/messages">Messages</Link>
                <Link to="/login">Sign in</Link>
              </div>
              <div className="footer-column">
                <strong>Need a hand?</strong>
                <span className="footer-support"><HelpCircle size={15} /> We’re here to help</span>
                <p>Start with an article or connect with a verified professional.</p>
              </div>
            </div>
            <div className="footer-bottom">
              <span>© 2026 IN4. Reliable information, thoughtfully shared.</span>
              <span>Privacy · Built with care</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
    </div>
  </DevelopmentNotice>
}
