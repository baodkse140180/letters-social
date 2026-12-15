import { useEffect, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

function App() {
  // Khởi tạo state danh sách bài viết và trạng thái ẩn/hiện bảng tin
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  console.log("Render App");

  // Cập nhật lượt thích bất biến bằng map() và spread operator
  function handleLike(id) {
    setPosts(prev => prev.map(post =>
      post.id === id ? { ...post, likes: post.likes + 1 } : post
    ));
  }

  // Đồng bộ tiêu đề tab trình duyệt theo số lượng bài viết
  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />
      <main className="page">
        <button onClick={() => setShowFeed(prev => !prev)}>
          {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>
        {showFeed && <NewsFeed posts={posts} onLike={handleLike} />}
      </main>
      <Footer />
    </>
  );
}
export default App;
