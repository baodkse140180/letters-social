const API_URL = "https://jsonplaceholder.typicode.com/posts";

// GET: tải 5 bài viết từ JSONPlaceholder (signal dùng để hủy request khi unmount)
export async function getPosts(signal) {
  const response = await fetch(API_URL + "?_limit=5", { signal });
  if (!response.ok) throw new Error("Không tải được bài viết");
  const data = await response.json();

  // Ánh xạ dữ liệu API (id, userId, title, body) về đúng cấu trúc PostCard hiện có.
  return data.map((item) => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    time: "Từ API",
    tag: "Công nghệ",
    content: item.body,
    image: null,
    reactions: {},
    userReaction: null,
    comments: [],
  }));
}

// POST: gửi bài viết dạng JSON (JSONPlaceholder chỉ mô phỏng, không lưu thật)
export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: post.tag,
      body: post.content,
      userId: 1,
    }),
  });
  if (!response.ok) throw new Error("Gửi bài viết thất bại");
  return response.json();
}
