import { useState } from "react";
import Avatar from "./Avatar";

const NAV_ITEMS = [
  {
    id: "all",
    label: "Bảng tin",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1V9.5z" />
      </svg>
    ),
  },
  {
    id: "map",
    label: "Bản đồ",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    id: "popular",
    label: "Nổi bật",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    id: "liked",
    label: "Đã thích",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
];

function Header({
  activeView,
  activeTab,
  showMap,
  onSelectTab,
  onToggleMap,
  onOpenComposer,
  onOpenProfile,
  searchQuery,
  onSearchChange,
  currentUser,
  userAvatar,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleNavClick(tabId) {
    if (tabId === "map") {
      onToggleMap();
    } else {
      onSelectTab(tabId);
    }
    setMobileMenuOpen(false);
  }

  function handleProfileClick() {
    onOpenProfile();
    setMobileMenuOpen(false);
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <a
            href="#main-feed"
            className="brand"
            aria-label="Letters Social - Trang chủ"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("all");
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              L
            </span>
            <span className="brand-text">Letters Social</span>
          </a>

          <div className="search-box">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <label htmlFor="desktop-search" className="sr-only">
              Tìm kiếm bài viết
            </label>
            <input
              id="desktop-search"
              type="search"
              className="search-input"
              placeholder="Tìm trên Letters Social..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <nav className="topbar-nav" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.id === "map"
                ? activeView === "feed" && showMap
                : activeView === "feed" && !showMap && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-tab ${isActive ? "is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                title={item.label}
                onClick={() => handleNavClick(item.id)}
              >
                {item.icon}
                <span className="nav-tab-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="topbar-right">
          <button
            type="button"
            className="topbar-create-btn"
            aria-label="Tạo bài viết mới"
            title="Tạo bài viết mới"
            onClick={() => {
              onOpenComposer();
              setMobileMenuOpen(false);
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>

          <button
            type="button"
            className={`user-pill ${activeView === "profile" ? "is-active" : ""}`}
            aria-current={activeView === "profile" ? "page" : undefined}
            aria-label={`Mở trang hồ sơ cá nhân của ${currentUser}`}
            title="Xem trang hồ sơ cá nhân"
            onClick={handleProfileClick}
          >
            <Avatar name={currentUser} size="sm" src={userAvatar} />
            <span className="user-pill-name">{currentUser}</span>
          </button>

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
              Tìm kiếm bài viết
            </label>
            <input
              id="mobile-search"
              type="search"
              className="search-input"
              placeholder="Tìm trên Letters Social..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <nav aria-label="Điều hướng di động">
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.id === "map"
                  ? activeView === "feed" && showMap
                  : activeView === "feed" && !showMap && activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`mobile-nav-item ${isActive ? "is-active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                className={`mobile-nav-item ${activeView === "profile" ? "is-active" : ""}`}
                aria-current={activeView === "profile" ? "page" : undefined}
                onClick={handleProfileClick}
              >
                <Avatar name={currentUser} size="sm" src={userAvatar} />
                <span>Hồ sơ cá nhân ({currentUser})</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
