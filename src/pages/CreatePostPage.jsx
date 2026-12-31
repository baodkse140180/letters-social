import { Link } from "react-router-dom";
import PostComposer from "../components/PostComposer";

export default function CreatePostPage({
  currentUser,
  userAvatar,
  onChangeUser,
  onAddPost,
  sending,
  sendError,
  attachedLocation,
  onAttachLocation,
  onClearLocation,
  darkMode,
}) {
  return (
    <section className="page-card-wrap" aria-label="Đăng bài mới">
      <div className="page-header-row">
        <div>
          <h1 className="page-heading">Đăng bài mới</h1>
          <p className="page-subheading">
            Chia sẻ suy nghĩ, hình ảnh hoặc vị trí check-in lên bảng tin Letters Social.
          </p>
        </div>
        <Link to="/map" className="btn-secondary btn-compact">
          📍 Chọn vị trí trên bản đồ
        </Link>
      </div>

      {attachedLocation && (
        <div className="api-status location-attached" role="status">
          <span>
            📍 Đang gắn vị trí từ Bản đồ: {attachedLocation.lat.toFixed(5)},{" "}
            {attachedLocation.lng.toFixed(5)}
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

      <PostComposer
        currentUser={currentUser}
        userAvatar={userAvatar}
        onChangeUser={onChangeUser}
        onAddPost={onAddPost}
        sending={sending}
        attachedLocation={attachedLocation}
        onAttachLocation={onAttachLocation}
        onClearLocation={onClearLocation}
        darkMode={darkMode}
      />
    </section>
  );
}
