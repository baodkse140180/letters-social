import { Link } from "react-router-dom";

const FAQS = [
  {
    q: "Làm sao để gắn vị trí bản đồ vào bài viết mới?",
    a: "Bạn có thể chọn vị trí ở trang Bản đồ (/map) rồi bấm \"Sử dụng vị trí này cho bài đăng\" — ứng dụng sẽ tự chuyển sang trang Đăng bài (/create) kèm tọa độ đã chọn. Ngoài ra, bạn cũng có thể bấm nút Check-in ngay trong khung soạn bài.",
  },
  {
    q: "Vì sao chuyển giữa các trang (/ → /map → /) không bị mất bài đã thích?",
    a: "Vì ứng dụng chạy theo mô hình SPA với React Router: toàn bộ state (posts, reactions, bộ lọc, vị trí) được lưu ở component gốc App, chỉ phần nội dung bên trong Routes thay đổi mà trình duyệt không tải lại trang.",
  },
  {
    q: "Vì sao tải lại trang (F5 / Refresh) sẽ làm mất bài viết mới đăng?",
    a: "Hiện tại ứng dụng là Front-end thuần, chưa có Database lưu trữ lâu dài. JSONPlaceholder chỉ là REST API giả lập: yêu cầu POST trả về phản hồi 201 thành công nhưng không lưu dữ liệu vào máy chủ, nên khi Refresh toàn bộ React State sẽ khởi tạo lại từ đầu.",
  },
  {
    q: "Làm sao để lọc bài viết theo chủ đề hoặc bài đã thích?",
    a: "Tại Trang chủ (/), chọn mục Chủ đề hoặc tích ô \"Chỉ xem bài đã thích\". Khi có ít nhất một bộ lọc đang bật, nút \"Xóa bộ lọc\" sẽ xuất hiện để đưa danh sách về mặc định.",
  },
];

export default function HelpPage() {
  return (
    <section className="card help-card" aria-label="Trợ giúp và câu hỏi thường gặp">
      <div className="page-header-row">
        <div>
          <h1 className="page-heading">Trợ giúp &amp; Hướng dẫn sử dụng</h1>
          <p className="page-subheading">
            Giải đáp nhanh các thao tác và cơ chế hoạt động của Letters Social Mini 5.0.
          </p>
        </div>
        <Link to="/" className="btn-secondary btn-compact">
          Về Trang chủ
        </Link>
      </div>

      <div className="faq-list">
        {FAQS.map((item) => (
          <article key={item.q} className="faq-item">
            <h3>{item.q}</h3>
            <p>{item.a}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
