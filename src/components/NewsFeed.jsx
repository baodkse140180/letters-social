import PostCard from "./PostCard";

function NewsFeed({
  posts,
  currentUser,
  userAvatar,
  onReact,
  onAddComment,
  onResetFilters,
  hasActiveFilter,
}) {
  if (posts.length === 0) {
    return (
      <section className="empty-state" aria-label="Bảng tin trống">
        <h3>Không có bài viết nào phù hợp</h3>
        <p>
          {hasActiveFilter
            ? "Thử xóa bộ lọc tìm kiếm hoặc chuyển về tab Bảng tin."
            : "Hãy là người đầu tiên chia sẻ bài viết lên bảng tin."}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onResetFilters}
          >
            Xem tất cả bài viết
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="feed-list" aria-label="Danh sách bài viết">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={currentUser}
          userAvatar={userAvatar}
          onReact={onReact}
          onAddComment={onAddComment}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
