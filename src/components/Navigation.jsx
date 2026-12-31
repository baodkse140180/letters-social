import { NavLink } from "react-router-dom";

const items = [
  ["/", "Trang chủ"],
  ["/create", "Đăng bài"],
  ["/map", "Bản đồ"],
  ["/profile", "Hồ sơ"],
  ["/about", "Giới thiệu"],
  ["/help", "Trợ giúp"],
];

// NavLink tự nhận biết tuyến hiện tại; end={to === "/"} giúp Trang chủ không luôn active
export default function Navigation() {
  return (
    <nav className="nav" aria-label="Điều hướng chính SPA">
      {items.map(([to, label]) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
