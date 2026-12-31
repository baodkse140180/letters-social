import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";

const LEARNED_TOPICS = [
  "Component, Props & State (Buổi 5)",
  "Form, Validation & Góp ý (Buổi 6)",
  "Conditional Rendering & Bộ lọc (Buổi 7)",
  "REST API GET/POST & AbortController (Buổi 8)",
  "Tích hợp bản đồ Mapbox GL JS & Geocoder (Buổi 9)",
  "React Router & Single Page Application (Buổi 10)",
];

const TECH_STACK = [
  "React 19",
  "Vite 8",
  "React Router DOM",
  "Mapbox GL JS",
  "JSONPlaceholder REST API",
  "GitHub Pages",
];

export default function AboutPage({ userAvatar }) {
  return (
    <div className="page-stack">
      {/* Hồ sơ cá nhân nhà phát triển */}
      <section className="card dev-hero-card" aria-label="Thông tin nhà phát triển">
        <div className="dev-cover" aria-hidden="true" />
        <div className="dev-identity">
          <div className="dev-avatar-wrap">
            <Avatar name="Đoàn Khoa Bảo" size="lg" src={userAvatar} />
          </div>
          <div className="dev-info">
            <span className="dev-badge">Nhà phát triển · Frontend Developer</span>
            <h1 className="page-heading">Đoàn Khoa Bảo</h1>
            <p className="dev-bio">
              Sinh viên ngành Lập trình Web — xây dựng mạng xã hội mini{" "}
              <strong>Letters Social Mini 5.0</strong> theo kiến trúc SPA hiện đại
              với React, REST API và bản đồ tương tác Mapbox.
            </p>
            <div className="dev-meta-list">
              <span>🎓 Môn: Ứng dụng Web</span>
              <span>💻 Ngành: Lập trình Web</span>
              <span>📍 TP. Hồ Chí Minh, Việt Nam</span>
            </div>
            <div className="dev-actions">
              <a
                href="https://github.com/baodkse140180/letters-social"
                target="_blank"
                rel="noreferrer"
                className="btn-primary btn-compact"
              >
                GitHub Repository
              </a>
              <Link to="/" className="btn-secondary btn-compact">
                Xem Bảng tin
              </Link>
              <Link to="/map" className="btn-secondary btn-compact">
                Mở Bản đồ
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Giới thiệu ứng dụng Letters Social Mini 5.0 */}
      <section className="card about-card" aria-label="Giới thiệu ứng dụng">
        <h2>Giới thiệu Letters Social Mini 5.0</h2>
        <p>
          <strong>Letters Social Mini</strong> là dự án thực hành môn Ứng dụng Web
          bằng React, phát triển xuyên suốt từ phiên bản 1.0 đến 5.0 theo mô hình
          Single Page Application (SPA).
        </p>

        <h3>Kiến thức đã áp dụng</h3>
        <ul className="about-list">
          {LEARNED_TOPICS.map((item) => (
            <li key={item}>✅ {item}</li>
          ))}
        </ul>

        <h3>Công nghệ sử dụng</h3>
        <div className="tech-pills">
          {TECH_STACK.map((tech) => (
            <span key={tech} className="tech-pill">
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
