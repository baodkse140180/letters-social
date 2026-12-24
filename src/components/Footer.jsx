import { useState } from "react";

function Footer() {
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");

  // Form góp ý đơn giản: kiểm tra rỗng rồi hiển thị lời cảm ơn
  function handleSubmit(event) {
    event.preventDefault();
    const clean = feedback.trim();
    if (!clean) {
      setMessage("Vui lòng nhập nội dung góp ý.");
      return;
    }
    setMessage("Cảm ơn bạn đã góp ý!");
    setFeedback("");
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span>© 2026 Letters Social Mini · Bảng tin lớp Ứng dụng Web</span>
        <form className="footer-feedback" onSubmit={handleSubmit} noValidate>
          <label htmlFor="footer-feedback-input" className="sr-only">
            Góp ý
          </label>
          <input
            id="footer-feedback-input"
            type="text"
            placeholder="Góp ý cho Letters Social..."
            value={feedback}
            maxLength={200}
            onChange={(e) => {
              setFeedback(e.target.value);
              if (message) setMessage("");
            }}
          />
          <button type="submit" className="btn-secondary">Gửi góp ý</button>
        </form>
        <div className="footer-links">
          <a href="#main-feed">Lên đầu bảng tin</a>
          <a href="#composer-content">Viết bài mới</a>
        </div>
      </div>
      {message && (
        <p className="footer-feedback-msg" role="status">
          {message}
        </p>
      )}
    </footer>
  );
}

export default Footer;
