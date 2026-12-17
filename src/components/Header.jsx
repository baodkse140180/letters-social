import { useState } from "react";
import Avatar from "./Avatar";

const NAV_ITEMS = [
  { id: "all", label: "Bảng tin" },
  { id: "liked", label: "Đã thích" },
  { id: "popular", label: "Nổi bật" },
];

function Header({
  activeView,
  activeTab,
  onSelectTab,
  onOpenProfile,
  searchQuery,
  onSearchChange,
  currentUser,
  userAvatar,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleNavClick(tabId) {
    onSelectTab(tabId);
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
              placeholder="Tìm bài viết, tác giả..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <nav className="topbar-nav" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === "feed" && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-tab ${isActive ? "is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="topbar-right">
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
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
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
            <label htmlFor="mobile-search" className="sr-only">
              Tìm kiếm bài viết
            </label>
            <input
              id="mobile-search"
              type="search"
              className="search-input"
              placeholder="Tìm bài viết, tác giả..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <nav aria-label="Điều hướng di động">
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === "feed" && activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`mobile-nav-item ${isActive ? "is-active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                className={`mobile-nav-item ${
                  activeView === "profile" ? "is-active" : ""
                }`}
                aria-current={activeView === "profile" ? "page" : undefined}
                onClick={handleProfileClick}
              >
                Hồ sơ cá nhân ({currentUser})
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
