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
  // Bản đồ: ẩn/hiện, vị trí đang chọn và vị trí gắn vào bài đăng tiếp theo
  const [showMap, setShowMap] = useState(false);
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
  async function handleAddPost({ author, content, tag, image, imageAlt }) {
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
        location: postLocation,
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

  function handleSearchChange(value) {
    setSearchQuery(value);
    if (value.trim() && activeView === "profile") {
      setActiveView("feed");
    }
  }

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

  // Đếm số bài lấy từ API và số bài cục bộ
  const apiCount = posts.filter((post) => String(post.id).startsWith("api-")).length;
  const localCount = posts.length - apiCount;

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
    <div className="app-shell">
      <a href="#main-feed" className="skip-link">
        Chuyển tới nội dung chính
      </a>

      <Header
        activeView={activeView}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenProfile={() => setActiveView("profile")}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        currentUser={profile.name}
        userAvatar={profile.avatar}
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
          {/* Left Navigation Rail */}
          <aside className="sidebar sidebar-left" aria-label="Lối tắt bảng tin">
            <div className="sidebar-section">
              <button
                type="button"
                className="sidebar-profile-card"
                onClick={() => setActiveView("profile")}
              >
                <Avatar name={profile.name} src={profile.avatar} />
                <div className="sidebar-profile-info">
                  <strong>{profile.name}</strong>
                  <span>Xem trang cá nhân</span>
                </div>
              </button>
            </div>

            <div className="sidebar-section">
              <h2 className="sidebar-heading">Khám phá</h2>
              <ul className="sidebar-nav">
                <li>
                  <button
                    type="button"
                    className={`sidebar-btn ${activeTab === "all" ? "is-active" : ""}`}
                    onClick={() => handleSelectTab("all")}
                  >
                    <span className="sidebar-icon" aria-hidden="true">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                      </svg>
                    </span>
                    Bảng tin chính
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`sidebar-btn ${activeTab === "popular" ? "is-active" : ""}`}
                    onClick={() => handleSelectTab("popular")}
                  >
                    <span className="sidebar-icon" aria-hidden="true">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </span>
                    Bài viết nổi bật
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`sidebar-btn ${activeTab === "liked" ? "is-active" : ""}`}
                    onClick={() => handleSelectTab("liked")}
                  >
                    <span className="sidebar-icon" aria-hidden="true">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                      </svg>
                    </span>
                    Bài viết đã thích
                  </button>
                </li>
              </ul>
            </div>

            <div className="sidebar-section">
              <h2 className="sidebar-heading">Lớp học</h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "13.5px",
                  color: "var(--color-ink-muted)",
                }}
              >
                Bảng tin lớp Ứng dụng Web — nơi chia sẻ tiến độ học React và trao đổi nhanh giữa các thành viên.
              </p>
            </div>
          </aside>

          {/* Center News Feed Column */}
          <main id="main-feed" className="feed-column">
            <div className="main-toolbar">
              {/* ? : chọn nhãn nút; && quyết định có render Form hay không */}
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowForm((v) => !v)}
              >
                {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowMap((v) => !v)}
              >
                {showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
              </button>
            </div>

            {/* showMap = false thì MapView unmount, cleanup gọi map.remove() */}
            {showMap && (
              <section className="map-panel">
                <h2>Bản đồ cộng đồng Letters Social Mini</h2>
                <MapView onLocationChange={setSelectedLocation} />
                {selectedLocation ? (
                  <div className="map-selected">
                    <p>
                      Đã chọn: {selectedLocation.lat.toFixed(5)},{" "}
                      {selectedLocation.lng.toFixed(5)}
                    </p>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        setPostLocation(selectedLocation);
                        setShowForm(true);
                      }}
                    >
                      Sử dụng vị trí này cho bài đăng
                    </button>
                  </div>
                ) : (
                  <p>Nhấn vào bản đồ để chọn vị trí.</p>
                )}
              </section>
            )}

            {postLocation && (
              <p className="api-status location-attached">
                📍 Bài đăng tiếp theo sẽ gắn vị trí {postLocation.lat.toFixed(5)},{" "}
                {postLocation.lng.toFixed(5)}
                <button
                  type="button"
                  className="post-more-btn"
                  onClick={() => setPostLocation(null)}
                >
                  Bỏ vị trí
                </button>
              </p>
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
            />
            )}

            {sending && <p className="api-status" role="status">Đang gửi bài viết...</p>}
            {sendError && (
              <p className="api-status api-error" role="alert">
                {sendError}. Nội dung vẫn được giữ, hãy thử lại.
              </p>
            )}

            <div className="feed-toolbar">
              <h1 className="feed-title">
                Bảng tin
                <span className="feed-count-badge">
                  {filteredPosts.length} bài viết
                </span>
              </h1>

              <div className="feed-toolbar-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleReload}
                  disabled={reloading || loading}
                >
                  {reloading ? "Đang tải lại..." : "Tải lại từ API"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowFeed((prev) => !prev)}
                >
                  {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
                </button>
              </div>
            </div>

            <div className="feed-filters">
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
              <label className="liked-only-label">
                <input
                  type="checkbox"
                  checked={likedOnly}
                  onChange={(e) => setLikedOnly(e.target.checked)}
                />
                Chỉ xem bài đã thích
              </label>
              {/* Chỉ hiện nút Xóa bộ lọc khi có ít nhất một bộ lọc đang bật */}
              {hasActiveFilter && (
                <button type="button" className="btn-secondary" onClick={handleClearFilters}>
                  Xóa bộ lọc
                </button>
              )}
              <span className="feed-visible-count">
                Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
              </span>
              {!loading && (
                <span className="feed-source-count">
                  {apiCount > 0
                    ? `${apiCount} bài từ API · ${localCount} bài cục bộ`
                    : `${localCount} bài cục bộ (chưa có bài từ API)`}
                </span>
              )}
            </div>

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

          {/* Right Community Rail */}
          <aside className="sidebar sidebar-right" aria-label="Thông tin cộng đồng">
            <div className="sidebar-section">
              <h2 className="sidebar-heading">Hoạt động</h2>
              <div className="stats-grid">
                <div className="stat-tile">
                  <span className="stat-value">{posts.length}</span>
                  <span className="stat-label">Bài viết</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-value">{totalReactions}</span>
                  <span className="stat-label">Cảm xúc</span>
                </div>
              </div>
            </div>

            <div className="sidebar-section">
              <h2 className="sidebar-heading">
                Bạn bè ({activeMembers.length})
              </h2>
              <ul className="member-list">
                {activeMembers.map((member) => {
                  const isMe =
                    member.trim().toLowerCase() ===
                    profile.name.trim().toLowerCase();
                  return (
                    <li key={member} className="member-item">
                      <span className="member-status-wrap">
                        <Avatar
                          name={member}
                          size="sm"
                          src={isMe ? profile.avatar : undefined}
                        />
                        <span className="status-dot" aria-hidden="true" />
                      </span>
                      <span>{member}</span>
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
