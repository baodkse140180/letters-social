import { useRef, useState } from "react";
import Avatar from "./Avatar";

const POST_TAGS = ["Chia sẻ", "Học tập", "Hỏi đáp", "Cảm xúc"];
const MAX_LENGTH = 500;
const MAX_IMAGE_SIZE_MB = 10;

function PostComposer({ currentUser, userAvatar, onChangeUser, onAddPost }) {
  const [content, setContent] = useState("");
  const [selectedTag, setSelectedTag] = useState("Chia sẻ");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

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

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedContent = content.trim();
    const trimmedAuthor = currentUser.trim() || "Thành viên mới";

    if (!trimmedContent && !imagePreview) {
      setError("Vui lòng nhập nội dung hoặc chọn một bức ảnh trước khi đăng.");
      return;
    }

    onAddPost({
      author: trimmedAuthor,
      content: trimmedContent,
      tag: selectedTag,
      image: imagePreview,
      imageAlt: imageName || `Ảnh đính kèm của ${trimmedAuthor}`,
    });

    setContent("");
    handleRemoveImage();
    setError("");
  }

  function handleKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      handleSubmit(event);
    }
  }

  return (
    <section className="composer-card" aria-label="Tạo bài viết mới">
      <form onSubmit={handleSubmit} noValidate>
        <div className="composer-header">
          <Avatar name={currentUser || "Bạn"} src={userAvatar} />
          <div className="composer-author-wrap">
            <label htmlFor="composer-author" className="composer-label">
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
          </div>
        </div>

        <label htmlFor="composer-content" className="sr-only">
          Nội dung bài viết
        </label>
        <textarea
          id="composer-content"
          className="composer-textarea"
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

        <div className="composer-toolbar">
          <div className="composer-tools-left">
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
              className={`photo-upload-btn ${imagePreview ? "has-image" : ""}`}
              onClick={() => fileInputRef.current?.click()}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              {imagePreview ? "Đổi ảnh" : "Thêm ảnh"}
            </button>

            <div className="composer-tags" role="group" aria-label="Chủ đề bài viết">
              {POST_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`tag-chip ${selectedTag === tag ? "is-selected" : ""}`}
                  aria-pressed={selectedTag === tag}
                  onClick={() => setSelectedTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="composer-submit-group">
            <span className="char-counter" aria-live="polite">
              {content.length}/{MAX_LENGTH}
            </span>
            <button type="submit" className="btn-primary">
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
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
              Đăng bài
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

export default PostComposer;
