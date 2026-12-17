import defaultAvatar from "../assets/default-avatar.jpg";

const SIZE_MAP = {
  sm: 32,
  md: 40,
  lg: 124,
};

function Avatar({ name = "Thành viên", size = "md", src }) {
  const dimension = SIZE_MAP[size] ?? 40;
  const sizeClass =
    size === "sm" ? " avatar-sm" : size === "lg" ? " avatar-lg" : "";

  return (
    <img
      src={src || defaultAvatar}
      alt={`Ảnh đại diện của ${name}`}
      width={dimension}
      height={dimension}
      className={`avatar${sizeClass}`}
      decoding="async"
    />
  );
}

export default Avatar;
