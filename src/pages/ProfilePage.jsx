import { useNavigate } from "react-router-dom";
import ProfileView from "../components/ProfilePage";

export default function ProfilePage({
  profile,
  onUpdateProfile,
  posts,
  onAddPost,
  sending,
  onReact,
  onAddComment,
}) {
  const navigate = useNavigate();

  return (
    <ProfileView
      profile={profile}
      onUpdateProfile={onUpdateProfile}
      posts={posts}
      onAddPost={onAddPost}
      sending={sending}
      onReact={onReact}
      onAddComment={onAddComment}
      onBackToFeed={() => navigate("/")}
    />
  );
}
