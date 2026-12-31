import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Avatar from "./Avatar";

const NAV_ITEMS = [
  {
    to: "/",
    label: "Trang chủ",
    end: true,
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 3.172 3 10.5V20a1 1 0 0 0 1 1h5.5v-6.5h5V21H20a1 1 0 0 0 1-1v-9.5l-9-7.328z" />
      </svg>
    ),
  },
  {
    to: "/create",
    label: "Đăng bài",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    to: "/map",
    label: "Bản đồ",
    icon: (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    to: "/profile",
    label: "Hồ sơ",
    icon: (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    to: "/about",
    label: "Giới thiệu",
    icon: (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
  },
];

function Header({
  darkMode,
  onToggleDarkMode,
  searchQuery,
  onSearchChange,
  currentUser,
  userAvatar,
  postCount,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="topbar fb-topbar">
      <div className="topbar-inner fb-topbar-inner">
        {/* Left: Facebook Circle Logo + Search Pill */}
        <div className="topbar-left">
          <Link
            to="/"
            className="fb-logo-link"
            aria-label="Letters Social - Trang chủ"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="fb-logo-circle" aria-hidden="true">
              f
            </span>
          </Link>

          <div className="search-box fb-search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <label htmlFor="desktop-search" className="sr-only">
              Tìm kiếm trên Letters Social
            </label>
            <input
              id="desktop-search"
              type="search"
              className="search-input fb-search-input"
              placeholder="Tìm kiếm trên Letters Social"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        {/* Center: Iconic Facebook Wide NavLink Tabs */}
        <nav className="topbar-nav fb-center-nav fb-center-nav-5" aria-label="Thanh biểu tượng chính">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `fb-nav-tab ${isActive ? "is-active" : ""}`
              }
              aria-label={item.label}
              title={item.label}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.icon}
            </NavLink>
          ))}
        </nav>

        {/* Right: Classic Facebook Circular Action Buttons + Avatar */}
        <div className="topbar-right fb-right-actions">
          <Link
            to="/create"
            className="fb-circle-btn"
            aria-label="Tạo bài viết mới"
            title="Đăng bài"
            onClick={() => setMobileMenuOpen(false)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </Link>

          <button
            type="button"
            className="fb-circle-btn"
            aria-label={darkMode ? "Chuyển sang giao diện sáng" : "Chuyển sang chế độ tối"}
            title={darkMode ? "Giao diện sáng" : "Chế độ tối"}
            onClick={onToggleDarkMode}
          >
            {darkMode ? (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <Link
            to="/"
            className="fb-circle-btn fb-badge-btn"
            aria-label="Thông báo bài viết"
            title={`${postCount} bài viết trên bảng tin`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm6.5-6v-5a6.5 6.5 0 0 0-5-6.32V4a1.5 1.5 0 0 0-3 0v.68A6.5 6.5 0 0 0 5.5 11v5l-1.5 1.5V19h16v-1.5L18.5 16z" />
            </svg>
            <span className="fb-notif-badge" aria-hidden="true">
              {Math.min(postCount, 9)}
            </span>
          </Link>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `fb-avatar-btn ${isActive ? "is-active" : ""}`
            }
            aria-label={`Trang cá nhân của ${currentUser}`}
            title={currentUser}
            onClick={() => setMobileMenuOpen(false)}
          >
            <Avatar name={currentUser} size="sm" src={userAvatar} />
          </NavLink>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav-drawer"
        className={`mobile-drawer ${mobileMenuOpen ? "is-open" : ""}`}
      >
        <div className="mobile-drawer-search">
          <div className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <label htmlFor="mobile-search" className="sr-only">
              Tìm kiếm trên Letters Social
            </label>
            <input
              id="mobile-search"
              type="search"
              className="search-input"
              placeholder="Tìm kiếm trên Letters Social"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <nav aria-label="Điều hướng di động">
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `mobile-nav-item ${isActive ? "is-active" : ""}`
                  }
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink
                to="/help"
                className={({ isActive }) =>
                  `mobile-nav-item ${isActive ? "is-active" : ""}`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>❓ Trợ giúp</span>
              </NavLink>
            </li>
            <li>
              <button
                type="button"
                className="mobile-nav-item"
                onClick={() => {
                  onToggleDarkMode();
                  setMobileMenuOpen(false);
                }}
              >
                <span>{darkMode ? "☀️ Giao diện sáng" : "🌙 Chế độ tối"}</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
