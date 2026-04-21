// utils/onlineStatus.js
export const getOnlineStatus = (user) => {
  if (user.is_active) {
    return {
      isOnline: true,
      status: "Online Now",
      lastSeen: null,
    };
  } else {
    return {
      isOnline: false,
      status: `Last seen ${formatLastSeen(user.last_seen)}`,
      lastSeen: user.last_seen,
    };
  }
};

export const formatLastSeen = (lastSeenDate) => {
  if (!lastSeenDate) return "recently";

  const now = new Date();
  const lastSeen = new Date(lastSeenDate);
  const diffMs = now - lastSeen;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  return lastSeen.toLocaleDateString();
};

// Simple helper function to check connection status
export const checkConnectionStatus = async (userId, profileId) => {
  try {
    // Check if user liked the profile
    const userLikedProfile = await Models.ProfileLike.filter({
      likerId: userId,
      likedId: profileId,
    });

    // Check if profile liked the user
    const profileLikedUser = await Models.ProfileLike.filter({
      likerId: profileId,
      likedId: userId,
    });

    return {
      isConnected: userLikedProfile.length > 0 && profileLikedUser.length > 0,
      isLiked: userLikedProfile.length > 0,
      hasLikedYou: profileLikedUser.length > 0,
    };
  } catch (error) {
    console.error("Error checking connection status:", error);
    return { isConnected: false, isLiked: false, hasLikedYou: false };
  }
};
