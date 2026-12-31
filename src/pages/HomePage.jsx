import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import PostComposer from "../components/PostComposer";
import NewsFeed from "../components/NewsFeed";
import { initialPosts } from "../data/posts";

const STORY_PALETTES = [
  "linear-gradient(155deg, #0866ff 0%, #38bdf8 100%)",
  "linear-gradient(155deg, #0f766e 0%, #34d399 100%)",
  "linear-gradient(155deg, #b45309 0%, #fbbf24 100%)",
  "linear-gradient(155deg, #be123c 0%, #fb7185 100%)",
];

const TOPICS = ["Tất cả", "Chia sẻ", "Học tập", "Hỏi đáp", "Cảm xúc", "Công nghệ"];

export default function HomePage({
  posts,
  filteredPosts,
  profile,
  onChangeUser,
  showForm,
  setShowForm,
  showFeed,
  setShowFeed,
  showMap,
  setShowMap,
  selectedTopic,
  setSelectedTopic,
  likedOnly,
  setLikedOnly,
  hasActiveFilter,
  onClearFilters,
  onSearchChange,
  loading,
  error,
  reloading,
  onReload,
  sending,
  sendError,
  onAddPost,
  onReact,
  onAddComment,
  postLocation,
  onAttachLocation,
  onClearLocation,
  apiCount,
  localCount,
  darkMode,
}) {
  return (
    <>
      {/* Facebook Stories Strip */}
      <section className="fb-stories" aria-label="Tin trong ngày">
        <Link to="/create" className="fb-story-card fb-story-create">
          <div className="fb-story-create-top">
            <Avatar name={profile.name} src={profile.avatar} />
          </div>
          <span className="fb-story-plus" aria-hidden="true">
            +
          </span>
          <span className="fb-story-create-label">Tạo tin</span>
        </Link>

        {initialPosts.slice(0, 4).map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className="fb-story-card"
            style={{ background: STORY_PALETTES[idx % STORY_PALETTES.length] }}
            onClick={() => onSearchChange(item.author)}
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
            onClick={onClearLocation}
          >
            Bỏ vị trí
          </button>
        </div>
      )}

      {showForm && (
        <PostComposer
          currentUser={profile.name}
          userAvatar={profile.avatar}
          onChangeUser={onChangeUser}
          onAddPost={onAddPost}
          sending={sending}
          attachedLocation={postLocation}
          onAttachLocation={onAttachLocation}
          onClearLocation={onClearLocation}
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
              onClick={onReload}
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

          {hasActiveFilter && (
            <button
              type="button"
              className="btn-clear-filter"
              onClick={onClearFilters}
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
        <p className="api-status" role="status">
          Đang tải bài viết từ API...
        </p>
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
          onReact={onReact}
          onAddComment={onAddComment}
          hasActiveFilter={hasActiveFilter}
          onResetFilters={onClearFilters}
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
    </>
  );
}
