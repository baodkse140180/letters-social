import { useRef, useState } from "react";
import Avatar from "./Avatar";
import MapView from "./MapView";

const POST_TYPES = [
  {
    id: "Chia sẻ",
    label: "Chia sẻ",
    color: "#1877F2",
    softBg: "#E7F1FE",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    id: "Học tập",
    label: "Học tập",
    color: "#0EA5E9",
    softBg: "#E0F2FE",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    ),
  },
  {
    id: "Hỏi đáp",
    label: "Hỏi đáp",
    color: "#F04438",
    softBg: "#FEE4E2",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  {
    id: "Cảm xúc",
    label: "Cảm xúc",
    color: "#F59E0B",
    softBg: "#FEF3C7",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
];

const MAX_LENGTH = 500;
const MAX_IMAGE_SIZE_MB = 10;

function PostComposer({
  currentUser,
  userAvatar,
  onChangeUser,
  onAddPost,
  sending = false,
  attachedLocation = null,
  onAttachLocation,
  onClearLocation,
  darkMode = false,
}) {
  const [content, setContent] = useState("");
  const [selectedTag, setSelectedTag] = useState("Chia sẻ");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName] = useState("");
  const [error, setError] = useState("");
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [draftLocation, setDraftLocation] = useState(null);
  const fileInputRef = useRef(null);

  const canSubmit = content.trim().length > 0 || Boolean(imagePreview);
  const activeType = POST_TYPES.find((item) => item.id === selectedTag);

  function handleImageSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, GIF, WebP...).");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setError(`Ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn ${MAX_IMAGE_SIZE_MB}MB.`);
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
        setImageName(file.name);
        setError("");
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveImage() {
    setImagePreview(null);
    setImageName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // Submit async: chờ POST xong, chỉ reset Form khi gửi thành công
  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;
    // Validation: không cho đăng bài rỗng
    if (!canSubmit) {
      setError("Vui lòng nhập nội dung hoặc chọn ảnh trước khi đăng.");
      return;
    }

    const trimmedContent = content.trim();
    const trimmedAuthor = currentUser.trim() || "Thành viên mới";

    const success = await onAddPost({
      author: trimmedAuthor,
      content: trimmedContent,
      tag: selectedTag,
      image: imagePreview,
      imageAlt: imageName || `Ảnh đính kèm của ${trimmedAuthor}`,
      location: attachedLocation || draftLocation || null,
    });

    // POST lỗi: giữ nguyên nội dung để người dùng thử lại
    if (success === false) return;

    setContent("");
    handleRemoveImage();
    setShowLocationPicker(false);
    setDraftLocation(null);
    setError("");
  }

  function handleKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && canSubmit) {
      handleSubmit(event);
    }
  }

  return (
    <section className="composer-card" aria-label="Tạo bài viết mới">
      <div className="composer-top-title">Tạo bài viết</div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="composer-header">
          <Avatar name={currentUser || "Bạn"} src={userAvatar} />
          <div className="composer-author-wrap">
            <label htmlFor="composer-author" className="sr-only">
              Đăng với tên
            </label>
            <input
              id="composer-author"
              type="text"
              className="composer-author-input"
              value={currentUser}
              onChange={(e) => onChangeUser(e.target.value)}
              placeholder="Nhập tên của bạn..."
              maxLength={40}
            />
            <div className="composer-meta-pills">
              <span className="composer-meta-pill">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                Công khai
              </span>
              {activeType && (
                <span
                  className="composer-meta-pill composer-type-badge"
                  style={{
                    color: activeType.color,
                    backgroundColor: activeType.softBg,
                  }}
                >
                  Chủ đề: {activeType.label}
                </span>
              )}
              {attachedLocation && (
                <span className="composer-meta-pill composer-location-pill">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {attachedLocation.lat.toFixed(4)}, {attachedLocation.lng.toFixed(4)}
                  {onClearLocation && (
                    <button
                      type="button"
                      className="composer-pill-clear"
                      aria-label="Bỏ vị trí đính kèm"
                      onClick={onClearLocation}
                    >
                      ×
                    </button>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        <label htmlFor="composer-content" className="sr-only">
          Nội dung bài viết
        </label>
        <textarea
          id="composer-content"
          className="composer-textarea composer-textarea-clean"
          placeholder={`${currentUser || "Bạn"} ơi, bạn đang nghĩ gì thế?`}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKeyDown}
          maxLength={MAX_LENGTH}
          rows={3}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "composer-error" : undefined}
        />

        <div className="composer-submeta">
          <span className="char-counter" aria-live="polite">
            {content.length}/{MAX_LENGTH}
          </span>
        </div>

        {imagePreview && (
          <div className="composer-image-preview">
            <img src={imagePreview} alt={imageName || "Xem trước ảnh tải lên"} />
            <button
              type="button"
              className="remove-image-btn"
              onClick={handleRemoveImage}
              aria-label="Xóa ảnh đã chọn"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Xóa ảnh
            </button>
          </div>
        )}

        {error && (
          <p id="composer-error" className="composer-error" role="alert">
            {error}
          </p>
        )}

        {/* Facebook-style "Thêm vào bài viết của bạn" bordered bar */}
        <div className="composer-addon-bar">
          <span className="composer-addon-label">Thêm vào bài viết của bạn</span>

          <div
            className="composer-addon-icons"
            role="group"
            aria-label="Thêm ảnh và chọn chủ đề bài viết"
          >
            <input
              ref={fileInputRef}
              id="composer-image-input"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageSelect}
            />
            <button
              type="button"
              className={`addon-icon-btn ${imagePreview ? "is-active" : ""}`}
              style={{
                "--addon-color": "#22A06B",
                "--addon-bg": "#DCFCE7",
              }}
              aria-label={imagePreview ? "Đổi ảnh đính kèm" : "Thêm ảnh"}
              title={imagePreview ? "Đổi ảnh" : "Ảnh"}
              onClick={() => fileInputRef.current?.click()}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span className="addon-tooltip">
                {imagePreview ? "Đổi ảnh" : "Ảnh"}
              </span>
            </button>

            <button
              type="button"
              className={`addon-icon-btn ${showLocationPicker || attachedLocation ? "is-active" : ""}`}
              style={{
                "--addon-color": "#E63946",
                "--addon-bg": "#FEE2E2",
              }}
              aria-label={showLocationPicker ? "Đóng bản đồ check-in" : "Chọn vị trí trên bản đồ"}
              aria-expanded={showLocationPicker}
              title="Check-in vị trí"
              onClick={() => setShowLocationPicker((v) => !v)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="addon-tooltip">Check-in</span>
            </button>

            <span className="addon-divider" aria-hidden="true" />

            {POST_TYPES.map((type) => {
              const isSelected = selectedTag === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  className={`addon-icon-btn ${isSelected ? "is-active" : ""}`}
                  style={{
                    "--addon-color": type.color,
                    "--addon-bg": type.softBg,
                  }}
                  aria-label={`Chủ đề ${type.label}`}
                  aria-pressed={isSelected}
                  title={type.label}
                  onClick={() => setSelectedTag(type.id)}
                >
                  {type.icon}
                  <span className="addon-tooltip">{type.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bản đồ check-in ngay trong khung đăng bài */}
        {showLocationPicker && (
          <div className="composer-map-box">
            <div className="composer-map-head">
              <strong>📍 Chọn vị trí đính kèm bài đăng</strong>
              <button
                type="button"
                className="map-close-btn"
                aria-label="Đóng chọn vị trí"
                onClick={() => setShowLocationPicker(false)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <MapView
              darkMode={darkMode}
              onLocationChange={(loc) => {
                setDraftLocation(loc);
                onAttachLocation?.(loc);
              }}
            />
            <div className="composer-map-foot">
              {attachedLocation || draftLocation ? (
                <>
                  <span className="map-coords-pill">
                    <span className="map-coords-dot" aria-hidden="true" />
                    Đã chọn: {(attachedLocation || draftLocation).lat.toFixed(5)},{" "}
                    {(attachedLocation || draftLocation).lng.toFixed(5)}
                  </span>
                  <button
                    type="button"
                    className="btn-primary btn-compact"
                    onClick={() => {
                      const loc = attachedLocation || draftLocation;
                      if (loc) onAttachLocation?.(loc);
                      setShowLocationPicker(false);
                    }}
                  >
                    Xác nhận vị trí
                  </button>
                </>
              ) : (
                <span className="map-hint">Nhấn vào bản đồ hoặc tìm địa điểm để gắn vị trí.</span>
              )}
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn-post-submit"
          disabled={sending}
        >
          {sending ? "Đang gửi..." : "Đăng"}
        </button>
      </form>
    </section>
  );
}

export default PostComposer;
