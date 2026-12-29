import { useRef, useState } from "react";
import Avatar from "./Avatar";
import {
  REACTIONS,
  REACTION_MAP,
  getTopReactions,
  getTotalReactions,
} from "../data/reactions";
import "./PostCard.css";

function PostCard({ post, currentUser, userAvatar, onReact, onAddComment }) {
  const isOwnPost =
    post.author.trim().toLowerCase() === (currentUser || "").trim().toLowerCase();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [copied, setCopied] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const closeTimerRef = useRef(null);

  // Bài dài hơn 120 ký tự sẽ có nút Xem thêm / Thu gọn
  const isLong = (post.content ?? "").length > 120;
  const displayContent =
    isLong && !expanded ? post.content.slice(0, 120).trimEnd() + "..." : post.content;

  const comments = post.comments ?? [];
  const totalReactions = getTotalReactions(post.reactions);
  const topReactions = getTopReactions(post.reactions, 3);
  const activeReaction = post.userReaction
    ? REACTION_MAP[post.userReaction]
    : null;

  function openPicker() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setPickerOpen(true);
  }

  function scheduleClosePicker() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      setPickerOpen(false);
    }, 180);
  }

  function handleQuickLike() {
    if (post.userReaction) {
      onReact(post.id, post.userReaction);
    } else {
      onReact(post.id, "like");
    }
    setPickerOpen(false);
  }

  function handlePickReaction(reactionId) {
    onReact(post.id, reactionId);
    setPickerOpen(false);
  }

  function handleCommentSubmit(event) {
    event.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, {
      id: Date.now(),
      author: currentUser.trim() || "Bạn",
      time: "Vừa xong",
      text: trimmed,
    });
    setCommentText("");
    setShowComments(true);
  }

  async function handleShare() {
    const shareText = post.content
      ? `${post.author}: "${post.content}"`
      : `Bài viết có ảnh từ ${post.author}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // Clipboard may be unavailable in restricted contexts; still give feedback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <article className="post-card">
      <div className="post-header">
        <div className="post-author-block">
          <Avatar name={post.author} src={isOwnPost ? userAvatar : undefined} />
          <div className="post-author-info">
            <h3 className="post-author-name">{post.author}</h3>
            <div className="post-meta-line">
              <span>{post.time}</span>
              <span aria-hidden="true">·</span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-label="Công khai"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
          </div>
        </div>

        {post.tag && <span className="post-tag-pill">{post.tag}</span>}
      </div>

      {post.content && (
        <p className="post-content">
          {displayContent}
          {isLong && (
            <button
              type="button"
              className="post-more-btn"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? "Thu gọn" : "Xem thêm"}
            </button>
          )}
        </p>
      )}

      {/* Chỉ hiện khi bài viết có vị trí đính kèm từ bản đồ */}
      {post.location && (
        <div className="post-location-chip">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>
            Có vị trí đính kèm · {post.location.lat.toFixed(5)}, {post.location.lng.toFixed(5)}
          </span>
        </div>
      )}

      {post.image && (
        <figure className="post-media">
          <img
            src={post.image}
            alt={post.imageAlt || `Ảnh đính kèm của ${post.author}`}
            loading="lazy"
            decoding="async"
          />
        </figure>
      )}

      <div className="post-stats">
        <span className="likes-summary">
          {topReactions.length > 0 ? (
            <span className="reaction-stack" aria-hidden="true">
              {topReactions.map((item) => (
                <span
                  key={item.id}
                  className="reaction-badge"
                  style={{ backgroundColor: item.bg }}
                  title={item.label}
                >
                  {item.emoji}
                </span>
              ))}
            </span>
          ) : (
            <span className="reaction-badge reaction-badge-empty" aria-hidden="true">
              👍
            </span>
          )}
          <span>
            {totalReactions} {totalReactions > 0 ? "cảm xúc" : "lượt thích"}
          </span>
        </span>
        <span>{comments.length} bình luận</span>
      </div>

      <div className="post-actions-bar">
        <div
          className="reaction-control"
          onMouseEnter={openPicker}
          onMouseLeave={scheduleClosePicker}
        >
          {pickerOpen && (
            <div
              className="reaction-tray"
              role="toolbar"
              aria-label="Chọn cảm xúc"
              onMouseEnter={openPicker}
              onMouseLeave={scheduleClosePicker}
            >
              {REACTIONS.map((item) => {
                const isSelected = post.userReaction === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`reaction-option ${isSelected ? "is-selected" : ""}`}
                    aria-label={item.label}
                    aria-pressed={isSelected}
                    title={item.label}
                    onClick={() => handlePickReaction(item.id)}
                  >
                    <span className="reaction-emoji" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <span className="reaction-tooltip">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            className={`action-btn reaction-main-btn ${
              activeReaction ? "is-reacted" : ""
            }`}
            style={activeReaction ? { color: activeReaction.color } : undefined}
            aria-pressed={Boolean(activeReaction)}
            onClick={handleQuickLike}
          >
            {activeReaction ? (
              <span className="action-emoji" aria-hidden="true">
                {activeReaction.emoji}
              </span>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
              </svg>
            )}
            <span>{activeReaction ? activeReaction.label : "Thích"}</span>
          </button>
        </div>

        <button
          type="button"
          className="action-btn"
          aria-expanded={showComments}
          onClick={() => setShowComments((prev) => !prev)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Bình luận
        </button>

        <button
          type="button"
          className={`action-btn ${copied ? "is-copied" : ""}`}
          onClick={handleShare}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          {copied ? "Đã sao chép" : "Chia sẻ"}
        </button>
      </div>

      {showComments && (
        <div className="comments-box">
          {comments.length > 0 && (
            <ul className="comment-list">
              {comments.map((comment) => (
                <li key={comment.id} className="comment-item">
                  <Avatar name={comment.author} size="sm" />
                  <div className="comment-bubble">
                    <div>
                      <span className="comment-author">{comment.author}</span>
                      <span className="comment-time">{comment.time}</span>
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <Avatar name={currentUser || "Bạn"} size="sm" src={userAvatar} />
            <label htmlFor={`comment-input-${post.id}`} className="sr-only">
              Viết bình luận cho bài viết của {post.author}
            </label>
            <input
              id={`comment-input-${post.id}`}
              type="text"
              className="comment-input"
              placeholder="Viết bình luận..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" className="btn-secondary">
              Gửi
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
