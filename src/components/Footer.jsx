import { useState } from "react";
import { Link } from "react-router-dom";

function Footer() {
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  // Form góp ý đơn giản: kiểm tra rỗng rồi hiển thị lời cảm ơn
  function handleSubmit(event) {
    event.preventDefault();
    const clean = feedback.trim();
    if (!clean) {
      setIsError(true);
      setMessage("Vui lòng nhập nội dung góp ý.");
      return;
    }
    setIsError(false);
    setMessage("Cảm ơn bạn đã góp ý!");
    setFeedback("");
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo" aria-hidden="true">L</span>
          <div>
            <strong>Letters Social Mini 4.1</strong>
            <span>© 2026 · Môn Ứng dụng Web · Mapbox + REST API</span>
          </div>
        </div>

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
          <button type="submit" className="btn-primary footer-submit-btn">
            Gửi góp ý
          </button>
        </form>

        <div className="footer-links">
          <Link to="/">Trang chủ</Link>
          <Link to="/create">Viết bài mới</Link>
          <Link to="/help">Trợ giúp</Link>
        </div>
      </div>

      {message && (
        <p
          className={`footer-feedback-msg ${isError ? "is-error" : ""}`}
          role={isError ? "alert" : "status"}
        >
          {message}
        </p>
      )}
    </footer>
  );
}

export default Footer;
