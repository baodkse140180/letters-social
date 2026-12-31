import { useEffect, useMemo, useState } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Header from "./components/Header";
import Navigation from "./components/Navigation";
import Avatar from "./components/Avatar";
import Footer from "./components/Footer";
import MapView from "./components/MapView";
import HomePage from "./pages/HomePage";
import CreatePostPage from "./pages/CreatePostPage";
import MapPage from "./pages/MapPage";
import ProfilePage from "./pages/ProfilePage";
import AboutPage from "./pages/AboutPage";
import HelpPage from "./pages/HelpPage";
import { initialPosts } from "./data/posts";
import { getTotalReactions } from "./data/reactions";
import { getPosts, sendPost } from "./services/postService";

// Gộp bài API vào danh sách hiện có, bỏ qua bài trùng id (tránh thêm trùng khi tải lại)
function mergeApiPosts(current, apiPosts) {
  const existingIds = new Set(current.map((post) => post.id));
  const freshPosts = apiPosts.filter((post) => !existingIds.has(post.id));
  return [...current, ...freshPosts];
}

function App() {
  // Toàn bộ State đặt ở App để chuyển trang (SPA) không mất dữ liệu
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [showForm, setShowForm] = useState(true);
  const [likedOnly, setLikedOnly] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [postLocation, setPostLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloading, setReloading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [profile, setProfile] = useState({
    name: "Đoàn Khoa Bảo",
    bio: "Sinh viên ngành Lập trình Web · Đang xây dựng Letters Social Mini 5.0 với React Router & Mapbox.",
    study: "Ngành Lập trình Web · Môn Ứng dụng Web",
    location: "TP. Hồ Chí Minh, Việt Nam",
    avatar: null,
    cover: null,
  });

  const navigate = useNavigate();
  const routeLocation = useLocation();
  const isProfileRoute = routeLocation.pathname === "/profile";
  const isMapRoute = routeLocation.pathname === "/map";

  // GET bài viết từ API khi App mount; cleanup hủy request bằng AbortController
  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        if (!controller.signal.aborted) {
          setPosts((current) => mergeApiPosts(current, apiPosts));
        }
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadPosts();
    return () => controller.abort();
  }, []);

  // Nút "Tải lại từ API": có loading riêng, không thêm trùng bài API
  async function handleReload() {
    try {
      setReloading(true);
      setError("");
      const apiPosts = await getPosts();
      setPosts((current) => mergeApiPosts(current, apiPosts));
    } catch (err) {
      setError(err.message);
    } finally {
      setReloading(false);
    }
  }

  // POST bài viết khi submit; thành công thì thêm vào state và chuyển về Trang chủ (/)
  async function handleAddPost({ author, content, tag, image, imageAlt, location }) {
    try {
      setSending(true);
      setSendError("");
      await sendPost({ content, tag });
      const localPost = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        author,
        time: "Vừa xong",
        tag,
        content,
        image: image || null,
        imageAlt: imageAlt || "",
        reactions: {},
        userReaction: null,
        comments: [],
        location: location ?? postLocation,
      };
      setPosts((prev) => [localPost, ...prev]);
      setPostLocation(null);
      setShowFeed(true);
      setActiveTab("all");
      setSearchQuery("");
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      if (routeLocation.pathname !== "/") {
        navigate("/");
      }
      return true;
    } catch (err) {
      setSendError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  // Chọn / đổi / bỏ cảm xúc kiểu Facebook bất biến
  function handleReact(postId, reactionId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;

        const nextReactions = { ...(post.reactions ?? {}) };
        const current = post.userReaction;

        if (current && nextReactions[current]) {
          nextReactions[current] = Math.max(0, nextReactions[current] - 1);
          if (nextReactions[current] === 0) {
            delete nextReactions[current];
          }
        }

        if (current === reactionId) {
          return { ...post, reactions: nextReactions, userReaction: null };
        }

        nextReactions[reactionId] = (nextReactions[reactionId] ?? 0) + 1;
        return { ...post, reactions: nextReactions, userReaction: reactionId };
      })
    );
  }

  // Thêm bình luận mới vào bài viết
  function handleAddComment(postId, comment) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [...(post.comments ?? []), comment] }
          : post
      )
    );
  }

  function handleSearchChange(value) {
    setSearchQuery(value);
    if (value.trim() && routeLocation.pathname !== "/") {
      navigate("/");
    }
  }

  // Đồng bộ chế độ sáng/tối kiểu Facebook lên thẻ html
  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

  // Đồng bộ tiêu đề tab trình duyệt theo tuyến hiện tại và số bài viết
  useEffect(() => {
    const titles = {
      "/": `Letters Social Mini - ${posts.length} bài viết`,
      "/create": "Đăng bài mới | Letters Social Mini",
      "/map": "Bản đồ cộng đồng | Letters Social Mini",
      "/profile": `${profile.name} · Hồ sơ | Letters Social Mini`,
      "/about": "Giới thiệu nhà phát triển | Letters Social Mini",
      "/help": "Trợ giúp | Letters Social Mini",
    };
    document.title =
      titles[routeLocation.pathname] || "Không tìm thấy trang | Letters Social Mini";
  }, [routeLocation.pathname, profile.name, posts.length]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let result = posts;

    if (activeTab === "liked") {
      result = result.filter((post) => Boolean(post.userReaction));
    } else if (activeTab === "popular") {
      result = [...result].sort(
        (a, b) => getTotalReactions(b.reactions) - getTotalReactions(a.reactions)
      );
    }

    if (selectedTopic !== "Tất cả") {
      result = result.filter((post) => post.tag === selectedTopic);
    }

    if (likedOnly) {
      result = result.filter((post) => Boolean(post.userReaction));
    }

    if (query) {
      result = result.filter(
        (post) =>
          post.content.toLowerCase().includes(query) ||
          post.author.toLowerCase().includes(query) ||
          (post.tag && post.tag.toLowerCase().includes(query))
      );
    }

    return result;
  }, [posts, activeTab, searchQuery, selectedTopic, likedOnly]);

  const apiCount = posts.filter((post) => String(post.id).startsWith("api-")).length;
  const localCount = posts.length - apiCount;
  const locationCount = posts.filter((post) => Boolean(post.location)).length;

  const totalReactions = useMemo(
    () => posts.reduce((sum, post) => sum + getTotalReactions(post.reactions), 0),
    [posts]
  );

  const activeMembers = useMemo(() => {
    const seen = new Set();
    return posts
      .map((post) => post.author)
      .filter((author) => {
        if (seen.has(author)) return false;
        seen.add(author);
        return true;
      });
  }, [posts]);

  const hasActiveFilter =
    activeTab !== "all" ||
    searchQuery.trim().length > 0 ||
    selectedTopic !== "Tất cả" ||
    likedOnly;

  function handleClearFilters() {
    setActiveTab("all");
    setSearchQuery("");
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
  }

  return (
    <div className="app-shell fb-shell" data-theme={darkMode ? "dark" : "light"}>
      <a href="#main-feed" className="skip-link">
        Chuyển tới nội dung chính
      </a>

      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((v) => !v)}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        currentUser={profile.name}
        userAvatar={profile.avatar}
        postCount={posts.length}
      />

      {/* Thanh điều hướng NavLink chuẩn Buổi 10 */}
      <Navigation />

      {isProfileRoute ? (
        <main id="main-feed" className="profile-route-main">
          <Routes>
            <Route
              path="/profile"
              element={
                <ProfilePage
                  profile={profile}
                  onUpdateProfile={setProfile}
                  posts={posts}
                  onAddPost={handleAddPost}
                  sending={sending}
                  onReact={handleReact}
                  onAddComment={handleAddComment}
                />
              }
            />
          </Routes>
        </main>
      ) : (
        <div className="social-layout">
          {/* Left Navigation Rail — Authentic Facebook Sidebar */}
          <aside className="sidebar sidebar-left fb-left-rail" aria-label="Lối tắt bảng tin">
            <ul className="fb-rail-list">
              <li>
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `fb-rail-item ${isActive ? "is-active" : ""}`
                  }
                >
                  <Avatar name={profile.name} size="sm" src={profile.avatar} />
                  <span className="fb-rail-label">{profile.name}</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `fb-rail-item ${isActive ? "is-active" : ""}`
                  }
                >
                  <span className="fb-rail-icon fb-icon-blue" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 3.172 3 10.5V20a1 1 0 0 0 1 1h5.5v-6.5h5V21H20a1 1 0 0 0 1-1v-9.5l-9-7.328z" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Trang chủ</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/create"
                  className={({ isActive }) =>
                    `fb-rail-item ${isActive ? "is-active" : ""}`
                  }
                >
                  <span className="fb-rail-icon fb-icon-green" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Đăng bài mới</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/map"
                  className={({ isActive }) =>
                    `fb-rail-item ${isActive ? "is-active" : ""}`
                  }
                >
                  <span className="fb-rail-icon fb-icon-pin" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Bản đồ cộng đồng</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/about"
                  className={({ isActive }) =>
                    `fb-rail-item ${isActive ? "is-active" : ""}`
                  }
                >
                  <span className="fb-rail-icon fb-icon-amber" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Giới thiệu</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/help"
                  className={({ isActive }) =>
                    `fb-rail-item ${isActive ? "is-active" : ""}`
                  }
                >
                  <span className="fb-rail-icon fb-icon-rose" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Trợ giúp</span>
                </NavLink>
              </li>
              <li>
                <button
                  type="button"
                  className="fb-rail-item"
                  onClick={() => setDarkMode((v) => !v)}
                >
                  <span className="fb-rail-icon fb-icon-slate" aria-hidden="true">
                    {darkMode ? "☀️" : "🌙"}
                  </span>
                  <span className="fb-rail-label">
                    {darkMode ? "Giao diện sáng" : "Chế độ tối"}
                  </span>
                </button>
              </li>
            </ul>

            <hr className="fb-rail-divider" />

            <div className="fb-rail-meta">
              <div className="fb-rail-section-title">Lối tắt lớp học</div>
              <p className="sidebar-desc">
                Letters Social Mini 5.0 · {apiCount} bài API · {localCount} bài cục bộ
              </p>
              <p className="fb-rail-legal">
                Quyền riêng tư · Điều khoản · React Router SPA · Letters Social © 2026
              </p>
            </div>
          </aside>

          {/* Center Route Outlet */}
          <main id="main-feed" className="feed-column">
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    posts={posts}
                    filteredPosts={filteredPosts}
                    profile={profile}
                    onChangeUser={(nextName) =>
                      setProfile((prev) => ({ ...prev, name: nextName }))
                    }
                    showForm={showForm}
                    setShowForm={setShowForm}
                    showFeed={showFeed}
                    setShowFeed={setShowFeed}
                    showMap={showMap}
                    setShowMap={setShowMap}
                    selectedTopic={selectedTopic}
                    setSelectedTopic={setSelectedTopic}
                    likedOnly={likedOnly}
                    setLikedOnly={setLikedOnly}
                    hasActiveFilter={hasActiveFilter}
                    onClearFilters={handleClearFilters}
                    onSearchChange={handleSearchChange}
                    loading={loading}
                    error={error}
                    reloading={reloading}
                    onReload={handleReload}
                    sending={sending}
                    sendError={sendError}
                    onAddPost={handleAddPost}
                    onReact={handleReact}
                    onAddComment={handleAddComment}
                    postLocation={postLocation}
                    onAttachLocation={(loc) => {
                      setSelectedLocation(loc);
                      setPostLocation(loc);
                    }}
                    onClearLocation={() => setPostLocation(null)}
                    apiCount={apiCount}
                    localCount={localCount}
                    darkMode={darkMode}
                  />
                }
              />
              <Route
                path="/create"
                element={
                  <CreatePostPage
                    currentUser={profile.name}
                    userAvatar={profile.avatar}
                    onChangeUser={(nextName) =>
                      setProfile((prev) => ({ ...prev, name: nextName }))
                    }
                    onAddPost={handleAddPost}
                    sending={sending}
                    sendError={sendError}
                    attachedLocation={postLocation}
                    onAttachLocation={(loc) => {
                      setSelectedLocation(loc);
                      setPostLocation(loc);
                    }}
                    onClearLocation={() => setPostLocation(null)}
                    darkMode={darkMode}
                  />
                }
              />
              <Route
                path="/map"
                element={
                  <MapPage
                    selectedLocation={selectedLocation}
                    onChooseLocation={(loc) => {
                      setSelectedLocation(loc);
                      setPostLocation(loc);
                    }}
                    onUseLocationForPost={(loc) => {
                      setSelectedLocation(loc);
                      setPostLocation(loc);
                    }}
                    darkMode={darkMode}
                  />
                }
              />
              <Route
                path="/about"
                element={<AboutPage userAvatar={profile.avatar} />}
              />
              <Route path="/help" element={<HelpPage />} />
              <Route
                path="*"
                element={
                  <section className="empty-state" aria-label="Không tìm thấy trang">
                    <h3>Không tìm thấy trang.</h3>
                    <p>Đường dẫn bạn vừa truy cập không tồn tại trong ứng dụng.</p>
                    <Link to="/" className="btn-primary">
                      Quay về Trang chủ
                    </Link>
                  </section>
                }
              />
            </Routes>
          </main>

          {/* Right Community Rail — Facebook Right Sidebar */}
          <aside className="sidebar sidebar-right fb-right-rail" aria-label="Bản đồ và người liên hệ">
            {/* Không nhân đôi MapView khi đang mở trang /map */}
            {!isMapRoute &&
              (showMap ? (
                <section className="map-panel sidebar-map-panel" aria-label="Bản đồ cộng đồng">
                  <div className="map-panel-header">
                    <div className="map-panel-title-group">
                      <span className="map-pin-badge" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </span>
                      <div>
                        <h2>Bản đồ cộng đồng Letters Social Mini</h2>
                        <span className="map-panel-subtitle">
                          TP. Hồ Chí Minh · Mapbox
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="map-close-btn"
                      aria-label="Đóng bản đồ"
                      title="Ẩn bản đồ"
                      onClick={() => setShowMap(false)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>

                  <MapView
                    onLocationChange={(loc) => {
                      setSelectedLocation(loc);
                    }}
                    darkMode={darkMode}
                  />

                  <div className="map-panel-footer">
                    {selectedLocation ? (
                      <div className="map-selected">
                        <p className="map-coords-pill">
                          <span className="map-coords-dot" aria-hidden="true" />
                          Đã chọn: {selectedLocation.lat.toFixed(5)},{" "}
                          {selectedLocation.lng.toFixed(5)}
                        </p>
                        <button
                          type="button"
                          className="btn-primary map-use-btn"
                          onClick={() => {
                            setPostLocation(selectedLocation);
                            navigate("/create");
                          }}
                        >
                          Sử dụng vị trí này cho bài đăng
                        </button>
                      </div>
                    ) : (
                      <p className="map-hint">Nhấn vào bản đồ để chọn vị trí.</p>
                    )}
                  </div>
                </section>
              ) : (
                <div className="sidebar-section map-promo-card">
                  <div className="map-promo-visual" aria-hidden="true">
                    <span className="map-promo-pin">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                      </svg>
                    </span>
                  </div>
                  <h2 className="sidebar-heading">Check-in bản đồ</h2>
                  <p className="sidebar-desc">
                    Chọn địa điểm tại TP.HCM bằng Mapbox để đính kèm vào bài viết mới của bạn.
                  </p>
                  <button
                    type="button"
                    className="btn-primary map-promo-btn"
                    onClick={() => setShowMap(true)}
                  >
                    Mở bản đồ cộng đồng
                  </button>
                </div>
              ))}

            <div className="sidebar-section">
              <h2 className="sidebar-heading">Hoạt động</h2>
              <div className="stats-grid stats-grid-3">
                <div className="stat-tile">
                  <span className="stat-value">{posts.length}</span>
                  <span className="stat-label">Bài viết</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-value">{totalReactions}</span>
                  <span className="stat-label">Cảm xúc</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-value">{locationCount}</span>
                  <span className="stat-label">Check-in</span>
                </div>
              </div>
            </div>

            <div className="fb-contacts-block">
              <div className="fb-contacts-header">
                <h2 className="fb-rail-section-title">
                  Người liên hệ ({activeMembers.length})
                </h2>
              </div>
              <ul className="member-list fb-contacts-list">
                {activeMembers.map((member) => {
                  const isMe =
                    member.trim().toLowerCase() ===
                    profile.name.trim().toLowerCase();
                  return (
                    <li key={member}>
                      <button
                        type="button"
                        className="fb-contact-item"
                        onClick={() => handleSearchChange(member)}
                        title={`Lọc bài viết của ${member}`}
                      >
                        <span className="member-status-wrap">
                          <Avatar
                            name={member}
                            size="sm"
                            src={isMe ? profile.avatar : undefined}
                          />
                          <span className="status-dot" aria-hidden="true" />
                        </span>
                        <span className="fb-contact-name">{member}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default App;
