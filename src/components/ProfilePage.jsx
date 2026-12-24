import { useRef, useState } from "react";
import Avatar from "./Avatar";
import PostComposer from "./PostComposer";
import PostCard from "./PostCard";
import { getTotalReactions } from "../data/reactions";

const PROFILE_TABS = [
  { id: "posts", label: "Bài viết" },
  { id: "photos", label: "Ảnh" },
  { id: "about", label: "Giới thiệu" },
];

function ProfilePage({
  profile,
  onUpdateProfile,
  posts,
  onAddPost,
  sending,
  onReact,
  onAddComment,
  onBackToFeed,
}) {
  const [profileTab, setProfileTab] = useState("posts");
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    name: profile.name,
    bio: profile.bio,
    study: profile.study,
    location: profile.location,
  });

  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const normalizedName = profile.name.trim().toLowerCase();
  const userPosts = posts.filter(
    (post) => post.author.trim().toLowerCase() === normalizedName
  );
  const userPhotoPosts = userPosts.filter((post) => Boolean(post.image));
  const totalReactions = userPosts.reduce(
    (sum, post) => sum + getTotalReactions(post.reactions),
    0
  );

  function handleOpenEdit() {
    setDraft({
      name: profile.name,
      bio: profile.bio,
      study: profile.study,
      location: profile.location,
    });
    setIsEditing(true);
  }

  function handleSaveProfile(event) {
    event.preventDefault();
    const nextName = draft.name.trim() || "Bạn";
    onUpdateProfile({
      ...profile,
      name: nextName,
      bio: draft.bio.trim(),
      study: draft.study.trim(),
      location: draft.location.trim(),
    });
    setIsEditing(false);
  }

  function handleImageUpload(event, field) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateProfile({
          ...profile,
          [field]: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  return (
    <main id="main-feed" className="profile-page">
      <div className="profile-top-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onBackToFeed}
        >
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
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Quay lại bảng tin
        </button>
      </div>

      {/* Facebook-style Profile Hero Card */}
      <section className="profile-hero-card" aria-label="Thông tin hồ sơ cá nhân">
        <div
          className={`profile-cover ${profile.cover ? "has-custom-cover" : ""}`}
        >
          {profile.cover ? (
            <img
              src={profile.cover}
              alt="Ảnh bìa trang cá nhân"
              className="profile-cover-img"
            />
          ) : (
            <svg
              className="profile-cover-art"
              viewBox="0 0 1200 320"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="coverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1877F2" />
                  <stop offset="55%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#E7F1FE" />
                </linearGradient>
              </defs>
              <rect width="1200" height="320" fill="url(#coverGrad)" />
              <circle cx="960" cy="60" r="180" fill="rgba(255,255,255,0.16)" />
              <circle cx="1060" cy="240" r="130" fill="rgba(24,119,242,0.18)" />
              <path
                d="M0 245 Q 300 175 620 235 T 1200 205 L 1200 320 L 0 320 Z"
                fill="rgba(255,255,255,0.14)"
              />
            </svg>
          )}

          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => handleImageUpload(e, "cover")}
          />
          <button
            type="button"
            className="cover-upload-btn"
            onClick={() => coverInputRef.current?.click()}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Đổi ảnh bìa
          </button>
        </div>

        <div className="profile-identity-row">
          <div className="profile-avatar-wrap">
            <Avatar name={profile.name} size="lg" src={profile.avatar} />
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handleImageUpload(e, "avatar")}
            />
            <button
              type="button"
              className="avatar-upload-btn"
              aria-label="Đổi ảnh đại diện"
              title="Đổi ảnh đại diện"
              onClick={() => avatarInputRef.current?.click()}
            >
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
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
          </div>

          <div className="profile-identity-text">
            <h1 className="profile-name">{profile.name}</h1>
            <p className="profile-bio">
              {profile.bio || "Thành viên Letters Social"}
            </p>
            <div className="profile-inline-stats">
              <span>
                <strong>{userPosts.length}</strong> bài viết
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>{totalReactions}</strong> cảm xúc
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>{userPhotoPosts.length}</strong> ảnh
              </span>
            </div>
          </div>

          <div className="profile-cta-group">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setProfileTab("posts");
                document.getElementById("composer-content")?.focus();
              }}
            >
              + Thêm bài viết
            </button>
            <button
              type="button"
              className="btn-secondary"
              aria-expanded={isEditing}
              onClick={() =>
                isEditing ? setIsEditing(false) : handleOpenEdit()
              }
            >
              {isEditing ? "Đóng chỉnh sửa" : "Chỉnh sửa hồ sơ"}
            </button>
          </div>
        </div>

        {isEditing && (
          <form className="profile-edit-form" onSubmit={handleSaveProfile}>
            <h2 className="profile-edit-title">Chỉnh sửa thông tin cá nhân</h2>
            <div className="profile-edit-grid">
              <div className="form-field">
                <label htmlFor="profile-name-input">Tên hiển thị</label>
                <input
                  id="profile-name-input"
                  type="text"
                  maxLength={40}
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label htmlFor="profile-study-input">Lớp học / Chuyên ngành</label>
                <input
                  id="profile-study-input"
                  type="text"
                  maxLength={80}
                  value={draft.study}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, study: e.target.value }))
                  }
                  placeholder="VD: Lớp Ứng dụng Web"
                />
              </div>

              <div className="form-field">
                <label htmlFor="profile-location-input">Nơi sống</label>
                <input
                  id="profile-location-input"
                  type="text"
                  maxLength={60}
                  value={draft.location}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="VD: TP. Hồ Chí Minh"
                />
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="profile-bio-input">Tiểu sử ngắn</label>
                <textarea
                  id="profile-bio-input"
                  rows={2}
                  maxLength={160}
                  value={draft.bio}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  placeholder="Giới thiệu đôi nét về bạn..."
                />
              </div>
            </div>

            <div className="profile-edit-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsEditing(false)}
              >
                Hủy
              </button>
              <button type="submit" className="btn-primary">
                Lưu thay đổi
              </button>
            </div>
          </form>
        )}

        <nav className="profile-tabs" aria-label="Mục trên trang cá nhân">
          {PROFILE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`profile-tab-btn ${
                profileTab === tab.id ? "is-active" : ""
              }`}
              aria-current={profileTab === tab.id ? "page" : undefined}
              onClick={() => setProfileTab(tab.id)}
            >
              {tab.label}
              {tab.id === "posts" && (
                <span className="profile-tab-count">{userPosts.length}</span>
              )}
              {tab.id === "photos" && (
                <span className="profile-tab-count">
                  {userPhotoPosts.length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </section>

      {/* Profile Content Area */}
      {profileTab === "posts" && (
        <div className="profile-body-grid">
          <aside className="profile-left-col" aria-label="Tóm tắt cá nhân">
            <div className="sidebar-section">
              <h2 className="sidebar-heading">Giới thiệu</h2>
              <p className="profile-intro-bio">
                {profile.bio || "Chưa có tiểu sử. Nhấn Chỉnh sửa hồ sơ để thêm."}
              </p>
              <ul className="profile-meta-list">
                <li>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                  </svg>
                  <span>{profile.study || "Lớp Ứng dụng Web"}</span>
                </li>
                <li>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{profile.location || "Việt Nam"}</span>
                </li>
              </ul>
            </div>

            <div className="sidebar-section">
              <div className="section-header-row">
                <h2 className="sidebar-heading" style={{ margin: 0 }}>
                  Ảnh gần đây
                </h2>
                {userPhotoPosts.length > 0 && (
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => setProfileTab("photos")}
                  >
                    Xem tất cả
                  </button>
                )}
              </div>

              {userPhotoPosts.length > 0 ? (
                <div className="profile-mini-photos">
                  {userPhotoPosts.slice(0, 6).map((post) => (
                    <img
                      key={post.id}
                      src={post.image}
                      alt={post.imageAlt || "Ảnh đã đăng"}
                      loading="lazy"
                    />
                  ))}
                </div>
              ) : (
                <p className="muted-note">
                  Chưa có ảnh nào. Hãy đăng bài kèm ảnh để lưu tại đây.
                </p>
              )}
            </div>
          </aside>

          <div className="profile-right-col">
            <PostComposer
              currentUser={profile.name}
              userAvatar={profile.avatar}
              onChangeUser={(nextName) =>
                onUpdateProfile({ ...profile, name: nextName })
              }
              onAddPost={onAddPost}
              sending={sending}
            />

            {userPosts.length > 0 ? (
              <section className="feed-list" aria-label="Bài viết của bạn">
                {userPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={profile.name}
                    userAvatar={profile.avatar}
                    onReact={onReact}
                    onAddComment={onAddComment}
                  />
                ))}
              </section>
            ) : (
              <section className="empty-state">
                <h3>Bạn chưa có bài viết nào</h3>
                <p>
                  Hãy viết dòng trạng thái đầu tiên hoặc chia sẻ một bức ảnh ngay
                  phía trên — bài viết sẽ hiển thị ở cả trang cá nhân và bảng tin
                  chính.
                </p>
              </section>
            )}
          </div>
        </div>
      )}

      {profileTab === "photos" && (
        <section className="sidebar-section" aria-label="Thư viện ảnh cá nhân">
          <h2 className="sidebar-heading">
            Ảnh đã chia sẻ ({userPhotoPosts.length})
          </h2>
          {userPhotoPosts.length > 0 ? (
            <div className="profile-photo-gallery">
              {userPhotoPosts.map((post) => (
                <figure key={post.id} className="gallery-item">
                  <img
                    src={post.image}
                    alt={post.imageAlt || "Ảnh bài viết"}
                    loading="lazy"
                  />
                  {post.content && <figcaption>{post.content}</figcaption>}
                </figure>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ border: "none", padding: "32px 16px" }}>
              <h3>Chưa có ảnh nào</h3>
              <p>Khi bạn đăng bài viết có đính kèm ảnh, toàn bộ ảnh sẽ xuất hiện tại đây.</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setProfileTab("posts")}
              >
                Đăng bài kèm ảnh
              </button>
            </div>
          )}
        </section>
      )}

      {profileTab === "about" && (
        <section className="sidebar-section" aria-label="Chi tiết giới thiệu">
          <div className="section-header-row" style={{ marginBottom: "16px" }}>
            <h2 className="sidebar-heading" style={{ margin: 0 }}>
              Thông tin chi tiết
            </h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleOpenEdit}
            >
              Chỉnh sửa
            </button>
          </div>
          <dl className="about-dl">
            <div>
              <dt>Tên hiển thị</dt>
              <dd>{profile.name}</dd>
            </div>
            <div>
              <dt>Tiểu sử</dt>
              <dd>{profile.bio || "Chưa cập nhật"}</dd>
            </div>
            <div>
              <dt>Lớp học / Chuyên ngành</dt>
              <dd>{profile.study || "Lớp Ứng dụng Web"}</dd>
            </div>
            <div>
              <dt>Nơi sống</dt>
              <dd>{profile.location || "Việt Nam"}</dd>
            </div>
          </dl>
        </section>
      )}
    </main>
  );
}

export default ProfilePage;
