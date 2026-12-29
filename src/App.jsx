import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import PostComposer from "./components/PostComposer";
import NewsFeed from "./components/NewsFeed";
import ProfilePage from "./components/ProfilePage";
import Avatar from "./components/Avatar";
import Footer from "./components/Footer";
import MapView from "./components/MapView";
import { initialPosts } from "./data/posts";
import { getTotalReactions } from "./data/reactions";
import { getPosts, sendPost } from "./services/postService";

const TOPICS = ["Tất cả", "Chia sẻ", "Học tập", "Hỏi đáp", "Cảm xúc", "Công nghệ"];

const STORY_PALETTES = [
  "linear-gradient(155deg, #0866ff 0%, #38bdf8 100%)",
  "linear-gradient(155deg, #0f766e 0%, #34d399 100%)",
  "linear-gradient(155deg, #b45309 0%, #fbbf24 100%)",
  "linear-gradient(155deg, #be123c 0%, #fb7185 100%)",
];

// Gộp bài API vào danh sách hiện có, bỏ qua bài trùng id (tránh thêm trùng khi tải lại)
function mergeApiPosts(current, apiPosts) {
  const existingIds = new Set(current.map((post) => post.id));
  const freshPosts = apiPosts.filter((post) => !existingIds.has(post.id));
  return [...current, ...freshPosts];
}

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [activeView, setActiveView] = useState("feed");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  // Conditional Rendering: ẩn/hiện Form đăng bài và lọc bài đã thích
  const [showForm, setShowForm] = useState(true);
  const [likedOnly, setLikedOnly] = useState(false);
  // Bản đồ ở sidebar phải: mặc định mở, có thể ẩn/hiện để kiểm tra cleanup
  const [showMap, setShowMap] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [postLocation, setPostLocation] = useState(null);
  // State cho GET (tải bài viết) và POST (gửi bài viết)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloading, setReloading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [profile, setProfile] = useState({
    name: "Bạn",
    bio: "Thành viên lớp Ứng dụng Web · Đang xây dựng Letters Social với React.",
    study: "Lớp Ứng dụng Web",
    location: "Việt Nam",
    avatar: null,
    cover: null,
  });

  // GET bài viết từ API khi App mount; cleanup hủy request bằng AbortController
  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => mergeApiPosts(current, apiPosts));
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

  // POST bài viết khi người dùng submit; trả về true nếu thành công để Form tự reset
  async function handleAddPost({ author, content, tag, image, imageAlt, location }) {
    try {
      setSending(true);
      setSendError("");
      await sendPost({ content, tag });
      const localPost = {
        id: `local-${Date.now()}`,
        author,
        time: "Vừa xong",
        tag,
        content,
        image: image || null,
        imageAlt: imageAlt || "",
        reactions: {},
        userReaction: null,
        comments: [],
        // Vị trí đính kèm chỉ nằm trong React State (JSONPlaceholder không lưu)
        location: location ?? postLocation,
      };
      setPosts((prev) => [localPost, ...prev]);
      setPostLocation(null);
      setShowFeed(true);
      setActiveTab("all");
      setSearchQuery("");
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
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
          return {
            ...post,
            reactions: nextReactions,
            userReaction: null,
          };
        }

        nextReactions[reactionId] = (nextReactions[reactionId] ?? 0) + 1;
        return {
          ...post,
          reactions: nextReactions,
          userReaction: reactionId,
        };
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

  function handleSelectTab(tabId) {
    setActiveTab(tabId);
    setActiveView("feed");
  }

  function handleToggleMap() {
    setActiveView("feed");
    setShowMap((v) => !v);
  }

  function handleOpenComposer() {
    setActiveView("feed");
    setShowForm(true);
  }

  function handleSearchChange(value) {
    setSearchQuery(value);
    if (value.trim() && activeView === "profile") {
      setActiveView("feed");
    }
  }

  // Đồng bộ chế độ sáng/tối kiểu Facebook lên thẻ html
  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

  // Đồng bộ tiêu đề tab trình duyệt
  useEffect(() => {
    document.title =
      activeView === "profile"
        ? `${profile.name} · Hồ sơ cá nhân | Letters Social`
        : `Letters Social - ${posts.length} bài viết`;
  }, [activeView, profile.name, posts.length]);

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

    // Chỉ giữ bài đã thích (đã thả cảm xúc) khi bật checkbox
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

  // Đếm số bài lấy từ API, bài cục bộ và bài có đính kèm vị trí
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

  // Xóa bộ lọc: đưa tất cả bộ lọc về mặc định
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
        activeView={activeView}
        activeTab={activeTab}
        showMap={showMap}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((v) => !v)}
        onSelectTab={handleSelectTab}
        onToggleMap={handleToggleMap}
        onOpenComposer={handleOpenComposer}
        onOpenProfile={() => setActiveView("profile")}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        currentUser={profile.name}
        userAvatar={profile.avatar}
        postCount={posts.length}
      />

      {activeView === "profile" ? (
        <ProfilePage
          profile={profile}
          onUpdateProfile={setProfile}
          posts={posts}
          onAddPost={handleAddPost}
          sending={sending}
          onReact={handleReact}
          onAddComment={handleAddComment}
          onBackToFeed={() => setActiveView("feed")}
        />
      ) : (
        <div className="social-layout">
          {/* Left Navigation Rail — Authentic Facebook Sidebar */}
          <aside className="sidebar sidebar-left fb-left-rail" aria-label="Lối tắt bảng tin">
            <ul className="fb-rail-list">
              <li>
                <button
                  type="button"
                  className="fb-rail-item"
                  onClick={() => setActiveView("profile")}
                >
                  <Avatar name={profile.name} size="sm" src={profile.avatar} />
                  <span className="fb-rail-label">{profile.name}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={`fb-rail-item ${activeTab === "all" ? "is-active" : ""}`}
                  onClick={() => handleSelectTab("all")}
                >
                  <span className="fb-rail-icon fb-icon-blue" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 3.172 3 10.5V20a1 1 0 0 0 1 1h5.5v-6.5h5V21H20a1 1 0 0 0 1-1v-9.5l-9-7.328z" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Bảng tin</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={`fb-rail-item ${showMap ? "is-active" : ""}`}
                  onClick={handleToggleMap}
                >
                  <span className="fb-rail-icon fb-icon-pin" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Bản đồ cộng đồng</span>
                  {showMap && <span className="sidebar-live-dot" aria-hidden="true" />}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={`fb-rail-item ${activeTab === "popular" ? "is-active" : ""}`}
                  onClick={() => handleSelectTab("popular")}
                >
                  <span className="fb-rail-icon fb-icon-amber" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Bài viết nổi bật</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={`fb-rail-item ${activeTab === "liked" ? "is-active" : ""}`}
                  onClick={() => handleSelectTab("liked")}
                >
                  <span className="fb-rail-icon fb-icon-rose" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">Bài viết đã thích</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="fb-rail-item"
                  onClick={() => setShowForm((v) => !v)}
                >
                  <span className="fb-rail-icon fb-icon-green" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                  </span>
                  <span className="fb-rail-label">
                    {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
                  </span>
                </button>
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
                Letters Social Mini 4.1 · {apiCount} bài API · {localCount} bài cục bộ
              </p>
              <p className="fb-rail-legal">
                Quyền riêng tư · Điều khoản · Quảng cáo · Cookie · Letters Social © 2026
              </p>
            </div>
          </aside>

          {/* Center News Feed Column */}
          <main id="main-feed" className="feed-column">
            {/* Facebook Stories Strip */}
            <section className="fb-stories" aria-label="Tin trong ngày">
              <button
                type="button"
                className="fb-story-card fb-story-create"
                onClick={() => setShowForm(true)}
              >
                <div className="fb-story-create-top">
                  <Avatar name={profile.name} src={profile.avatar} />
                </div>
                <span className="fb-story-plus" aria-hidden="true">+</span>
                <span className="fb-story-create-label">Tạo tin</span>
              </button>

              {initialPosts.slice(0, 4).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className="fb-story-card"
                  style={{ background: STORY_PALETTES[idx % STORY_PALETTES.length] }}
                  onClick={() => setSearchQuery(item.author)}
                  title={`Xem bài viết của ${item.author}`}
                >
                  <span className="fb-story-avatar-ring">
                    <Avatar name={item.author} size="sm" />
                  </span>
                  <span className="fb-story-snippet">{item.content}</span>
                  <span className="fb-story-author">{item.author}</span>
                </button>
              ))}
            </section>

            {/* Facebook-style Quick Status Dock & Action Toolbar */}
            <section className="quick-dock" aria-label="Thanh thao tác nhanh">
              <div className="quick-dock-top">
                <Avatar name={profile.name} src={profile.avatar} />
                <button
                  type="button"
                  className="quick-dock-prompt"
                  onClick={() => setShowForm((v) => !v)}
                >
                  {showForm
                    ? "Đang mở khung soạn bài viết..."
                    : `${profile.name} ơi, bạn đang nghĩ gì thế?`}
                </button>
              </div>
              <div className="quick-dock-actions">
                {/* ? : chọn nhãn nút; && quyết định có render Form hay không */}
                <button
                  type="button"
                  className={`dock-action-btn ${showForm ? "is-active-blue" : ""}`}
                  onClick={() => setShowForm((v) => !v)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                  </svg>
                  <span>{showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}</span>
                </button>
                <button
                  type="button"
                  className={`dock-action-btn ${showMap ? "is-active-pin" : ""}`}
                  onClick={() => setShowMap((v) => !v)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}</span>
                </button>
                <button
                  type="button"
                  className={`dock-action-btn ${!showFeed ? "is-active-muted" : ""}`}
                  onClick={() => setShowFeed((prev) => !prev)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {showFeed ? (
                      <>
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </>
                    ) : (
                      <>
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    )}
                  </svg>
                  <span>{showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}</span>
                </button>
              </div>
            </section>

            {postLocation && (
              <div className="api-status location-attached" role="status">
                <span>
                  📍 Bài đăng tiếp theo sẽ gắn vị trí {postLocation.lat.toFixed(5)},{" "}
                  {postLocation.lng.toFixed(5)}
                </span>
                <button
                  type="button"
                  className="post-more-btn"
                  onClick={() => setPostLocation(null)}
                >
                  Bỏ vị trí
                </button>
              </div>
            )}

            {showForm && (
              <PostComposer
                currentUser={profile.name}
                userAvatar={profile.avatar}
                onChangeUser={(nextName) =>
                  setProfile((prev) => ({ ...prev, name: nextName }))
                }
                onAddPost={handleAddPost}
                sending={sending}
                attachedLocation={postLocation}
                onAttachLocation={(loc) => {
                  setSelectedLocation(loc);
                  setPostLocation(loc);
                }}
                onClearLocation={() => setPostLocation(null)}
                darkMode={darkMode}
              />
            )}

            {sending && (
              <p className="api-status" role="status">
                Đang gửi bài viết...
              </p>
            )}
            {sendError && (
              <p className="api-status api-error" role="alert">
                {sendError}. Nội dung vẫn được giữ, hãy thử lại.
              </p>
            )}

            {/* Unified Feed Control & Filter Bar */}
            <section className="feed-control-bar" aria-label="Bộ lọc và điều khiển bảng tin">
              <div className="feed-control-top">
                <div className="feed-title-wrap">
                  <h1 className="feed-title">Bảng tin</h1>
                  <span className="feed-count-badge">
                    Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
                  </span>
                </div>

                <div className="feed-toolbar-actions">
                  <button
                    type="button"
                    className="btn-secondary btn-compact"
                    onClick={handleReload}
                    disabled={reloading || loading}
                  >
                    <svg
                      className={reloading ? "icon-spin" : ""}
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="23 4 23 10 17 10" />
                      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                    </svg>
                    {reloading ? "Đang tải lại..." : "Tải lại từ API"}
                  </button>
                </div>
              </div>

              <div className="feed-filters">
                <div className="filter-group">
                  <label htmlFor="topic-filter">Chủ đề:</label>
                  <select
                    id="topic-filter"
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                  >
                    {TOPICS.map((topic) => (
                      <option key={topic}>{topic}</option>
                    ))}
                  </select>
                </div>

                <label className={`liked-only-label ${likedOnly ? "is-checked" : ""}`}>
                  <input
                    type="checkbox"
                    checked={likedOnly}
                    onChange={(e) => setLikedOnly(e.target.checked)}
                  />
                  Chỉ xem bài đã thích
                </label>

                {/* Chỉ hiện nút Xóa bộ lọc khi có ít nhất một bộ lọc đang bật */}
                {hasActiveFilter && (
                  <button
                    type="button"
                    className="btn-clear-filter"
                    onClick={handleClearFilters}
                  >
                    Xóa bộ lọc
                  </button>
                )}

                {!loading && (
                  <span className="feed-source-count">
                    {apiCount > 0
                      ? `${apiCount} bài từ API · ${localCount} bài cục bộ`
                      : `${localCount} bài cục bộ (chưa có bài từ API)`}
                  </span>
                )}
              </div>
            </section>

            {loading && (
              <p className="api-status" role="status">Đang tải bài viết từ API...</p>
            )}
            {error && (
              <p className="api-status api-error" role="alert">
                {error}. Đang dùng dữ liệu mẫu.
              </p>
            )}

            {showFeed ? (
              <NewsFeed
                posts={filteredPosts}
                currentUser={profile.name}
                userAvatar={profile.avatar}
                onReact={handleReact}
                onAddComment={handleAddComment}
                hasActiveFilter={hasActiveFilter}
                onResetFilters={handleClearFilters}
              />
            ) : (
              <section className="empty-state" aria-label="Bảng tin đang ẩn">
                <h3>Bảng tin đang tạm ẩn</h3>
                <p>
                  Nhấn &ldquo;Hiện bảng tin&rdquo; hoặc đăng bài viết mới để xem lại danh sách.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setShowFeed(true)}
                >
                  Hiện bảng tin
                </button>
              </section>
            )}
          </main>

          {/* Right Community Rail — Facebook Right Sidebar */}
          <aside className="sidebar sidebar-right fb-right-rail" aria-label="Bản đồ và người liên hệ">
            {/* showMap = false thì MapView unmount, cleanup gọi map.remove() */}
            {showMap ? (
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

                <MapView onLocationChange={setSelectedLocation} darkMode={darkMode} />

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
                          setShowForm(true);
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
            )}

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
                        onClick={() => setSearchQuery(member)}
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
