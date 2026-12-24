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
  // if trước return: bảng tin trống thì hiện thông báo thay cho danh sách
  if (posts.length === 0) {
    return (
      <section className="empty-state empty-feed" aria-label="Bảng tin trống">
        <h3>Chưa có bài viết nào. Hãy đăng bài đầu tiên!</h3>
        <p>
          {hasActiveFilter
            ? "Không có bài viết phù hợp với bộ lọc hiện tại."
            : "Bảng tin đang trống."}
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
