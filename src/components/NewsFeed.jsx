import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, onLike }) {
  console.log("Render NewsFeed");

  // Thiết lập effect khi NewsFeed mount và dọn dẹp (cleanup) khi unmount
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <section className="feed">
      <h2>Bảng tin ({posts.length} bài viết)</h2>
      {/* Duyệt mảng posts bằng map() và gắn key duy nhất */}
      {posts.map(post => <PostCard key={post.id} post={post} onLike={onLike} />)}
    </section>
  );
}
export default NewsFeed;
