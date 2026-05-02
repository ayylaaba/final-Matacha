import Models from "../models/Models.js";
import { io } from "../index.js"; // make sure this points to the socket.io instance
import { makeNotification } from "./notifications.js";

export const addProfileView = async (req, res) => {
  try {
    const { viewedId } = req.body;
    const viewerId = req.user.id;

    makeNotification("PROFILE_VIEW", viewerId, viewedId);

    if (viewerId === viewedId) {
      return res.status(400).json({ message: "Cannot view your own profile" });
    }

    // Check if already viewed
    const alreadyViewed = await Models.ProfileView.filter({
      viewerId,
      viewedId,
    });

    if (alreadyViewed.length === 0) {
      // Create view record
      await Models.ProfileView.create({ viewerId, viewedId });

      // Increment total views in profile table
      const profile = await Models.Profile.findById(viewedId);

      const currentViews = profile.profileviews || 0;
      const updatedViews = currentViews + 1;

      await Models.Profile.updateById(viewedId, { profileviews: updatedViews });

      // 🔥 REAL-TIME: Get viewer details and emit
      const viewerProfile = await Models.Profile.findById(viewerId);
      if (viewerProfile) {
        // Extract first photo
        let avatar_url = "/rose/rose4.jpg";
        if (viewerProfile.photos) {
          try {
            const photos = JSON.parse(viewerProfile.photos);
            avatar_url = photos[0] || avatar_url;
          } catch {}
        }
      }
    }

    return res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

export const addProfileLike = async (req, res) => {
  try {
    const likerId = req.user.id;
    const { likedId } = req.body;

    if (likerId === likedId) {
      return res.status(400).json({ message: "You cannot like yourself" });
    }

    // Check if already liked
    const exists = await Models.ProfileLike.filter({ likerId, likedId });
    if (exists.length > 0) {
      return res.status(400).json({ message: "Already liked" });
    }

    // Create like
    await Models.ProfileLike.create({ likerId, likedId });

    // Update likes count
    const profile = await Models.Profile.findById(likedId);
    const newLikes = (profile.profilelikes || 0) + 1;

    await Models.Profile.updateById(likedId, { profilelikes: newLikes });

    // 🔥 ADD THIS: Check for mutual like (connection)
    const mutualLike = await Models.ProfileLike.filter({
      likerId: likedId,
      likedId: likerId,
    });
    const isConnected = mutualLike.length > 0;

    // 🔥 ADD THIS: Get both users for real-time status updates
    const likerUser = await Models.User.findById(likerId);
    const likedUser = await Models.User.findById(likedId);

    // 🔥 ADD THIS: Send real-time status updates to BOTH users
    if (likedUser?.socketid) {
      io.to(likedUser.socketid).emit("profile_status_update", {
        hasLikedYou: true, // Tell liked user: "Someone liked you"
        isConnected: isConnected, // Tell if they're now connected
        profileId: likerId, // Who liked them
      });
    }

    if (likerUser?.socketid) {
      io.to(likerUser.socketid).emit("profile_status_update", {
        isLiked: true, // Tell liker: "You liked someone"
        isConnected: isConnected, // Tell if they're now connected
        profileId: likedId, // Who they liked
      });
    }

    // 🔥 REAL-TIME: Get liker details and emit
    const likerProfile = await Models.Profile.findById(likerId);

    if (likerProfile) {
      // Extract first photo
      let avatar_url = "/rose/rose4.jpg";
      if (likerProfile.photos) {
        try {
          const photos = JSON.parse(likerProfile.photos);
          avatar_url = photos[0] || avatar_url;
        } catch {}
      }
      const newLiker = {
        id: likerProfile.id,
        name: `${likerProfile.firstname} ${likerProfile.lastname}`,
        avatar_url: avatar_url,
        liked_at: new Date().toISOString(),
        time_ago: "Just now",
      };

      // Notify profile owner in realtime
      if (isConnected) makeNotification("MATCH", likerId, likedId);
      else makeNotification("LIKE", likerId, likedId);
      const likedUser = await Models.User.findById(likedId);
      if (likedUser?.socketid) {
        io.to(likedUser.socketid).emit("new_profile_like", {
          liker: newLiker,
          totalLikes: newLikes,
        });
        console.log(`🔔 Sent real-time like notification to user ${likedId}`);
      }
    }
    // Existing real-time code for likes count
    io.to(`likes_${likedId}`).emit("likes_updated", {
      profileId: likedId,
      totalLikes: newLikes,
    });

    return res.json({ message: "Profile liked", totalLikes: newLikes });
  } catch (err) {
    console.log("❌ Error in addProfileLike:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const removeProfileLike = async (req, res) => {
  try {
    const likerId = req.user.id;
    const { likedId } = req.body;

    // Check if like exists
    const likeRecords = await Models.ProfileLike.filter({ likerId, likedId });
    if (likeRecords.length === 0) {
      return res.status(400).json({ message: "You haven't liked this user" });
    }

    // Delete like
    const existingLikes = await Models.ProfileLike.filter({ likerId, likedId });
    if (existingLikes.length > 0) {
      await Models.ProfileLike.deleteById(existingLikes[0].id);
    }
    // Update likes count
    const profile = await Models.Profile.findById(likedId);
    const newLikes = Math.max((profile.profilelikes || 0) - 1, 0);

    await Models.Profile.updateById(likedId, { profilelikes: newLikes });
    // 🔥 ADD THIS: Send real-time status updates to BOTH users
    const likerUser = await Models.User.findById(likerId);
    const likedUser = await Models.User.findById(likedId);

    makeNotification("UNLIKE", likerId, likedId);
    if (likedUser?.socketid) {
      // Tell the liked user: "Someone unliked you"
      io.to(likedUser.socketid).emit("profile_status_update", {
        hasLikedYou: false, // Remove "Likes You" badge
        isConnected: false, // Remove connection if existed
        profileId: likerId,
      });
    }

    if (likerUser?.socketid) {
      // Tell the liker: "You unliked someone"
      io.to(likerUser.socketid).emit("profile_status_update", {
        isLiked: false, // Remove "Liked" badge
        isConnected: false, // Remove connection
        profileId: likedId,
      });
    }

    // Existing real-time code for likes count
    io.to(`likes_${likedId}`).emit("likes_updated", {
      profileId: likedId,
      totalLikes: newLikes,
    });

    // Socket emit to notify about unlike
    if (likedUser?.socketid) {
      io.to(likedUser.socketid).emit("profile_unliked", {
        totalLikes: newLikes,
        likedId,
        unlikerId: likerId, // 🔥 ADD THIS: Who unliked them
      });
    }
    return res.json({ message: "Like removed", totalLikes: newLikes });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};

export const getProfileViewers = async (req, res) => {
  try {
    const profileId = req.params.id;
    const thisUserId = req.user.id;

    // Verify the profile belongs to the authenticated user
    if (Number(profileId) !== Number(thisUserId)) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get all profile views for this user using your ORM
    const profileViews = await Models.ProfileView.filter({
      viewedId: profileId,
    });

    // Get viewer details for each profile view
    const viewersWithDetails = await Promise.all(
      profileViews.map(async (view) => {
        try {
          const viewerProfile = await Models.Profile.findById(view.viewerid);

          if (viewerProfile) {
            let avatar_url = "/rose/rose4.jpg";
            if (viewerProfile.photos) {
              try {
                const photos = JSON.parse(viewerProfile.photos);
                avatar_url = photos[0] || avatar_url;
              } catch {}
            }
            return {
              id: viewerProfile.id,
              name: `${viewerProfile.firstname} ${viewerProfile.lastname}`,
              avatar_url: avatar_url,
              viewed_at: view.created_at,
              time_ago: getTimeAgo(view.created_at),
            };
          }
          return null;
        } catch (error) {
          return null;
        }
      })
    );
    // 🔥 FIX: Filter out null values and send response
    const viewers = viewersWithDetails
      .filter((viewer) => viewer !== null)
      .sort((a, b) => new Date(b.viewed_at) - new Date(a.viewed_at));
    res.json({ success: true, viewers }); // 🔥 THIS WAS MISSING!
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Helper function to format time ago
function getTimeAgo(dateString) {
  const viewedAt = new Date(dateString);
  const now = new Date();
  const diffMs = now - viewedAt;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "1 day ago";
  return `${diffDays} days ago`;
}

// controllers/profileController.js - Add this method
export const getProfileLikers = async (req, res) => {
  try {
    const profileId = req.params.id;
    const thisUserId = req.user.id;

    // Verify the profile belongs to the authenticated user
    if (Number(profileId) !== Number(thisUserId)) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get all profile likes for this user using your ORM
    const profileLikes = await Models.ProfileLike.filter({
      likedId: profileId,
    });

    console.log(`❤️ Found ${profileLikes.length} profile likes:`, profileLikes);

    // Get liker details for each profile like
    const likersWithDetails = await Promise.all(
      profileLikes.map(async (like) => {
        try {
          // Get the liker's profile
          const likerProfile = await Models.Profile.findById(like.likerid);

          if (likerProfile) {
            let avatar_url = "/rose/rose4.jpg";
            if (likerProfile.photos) {
              try {
                const photos = JSON.parse(likerProfile.photos);
                avatar_url = photos[0] || avatar_url;
              } catch {}
            }

            return {
              id: likerProfile.id,
              name: `${likerProfile.firstname} ${likerProfile.lastname}`,
              avatar_url: avatar_url,
              liked_at: like.created_at,
              time_ago: getTimeAgo(like.created_at),
            };
          }
          return null;
        } catch (error) {
          console.error("Error fetching liker details:", error);
          return null;
        }
      })
    );

    // Filter out null values and sort by most recent
    const likers = likersWithDetails
      .filter((liker) => liker !== null)
      .sort((a, b) => new Date(b.liked_at) - new Date(a.liked_at));

    res.json({ success: true, likers });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Add this to your profileController.js
export const checkProfileStatus = async (req, res) => {
  try {
    const profileId = req.params.id;
    const userId = req.user.id;
    // Check if user liked this profile
    const userLikedProfile = await Models.ProfileLike.filter({
      likerId: userId,
      likedId: profileId,
    });

    // Check if profile liked user
    const profileLikedUser = await Models.ProfileLike.filter({
      likerId: profileId,
      likedId: userId,
    });

    const isLiked = userLikedProfile.length > 0;
    const hasLikedYou = profileLikedUser.length > 0;
    const isConnected = isLiked && hasLikedYou;

    res.json({
      isLiked,
      hasLikedYou,
      isConnected,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// controllers/profileController.js - Add this method
export const reportFakeAccount = async (req, res) => {
  try {
    const reporterId = req.user.id;
    const { reportedUserId, reason } = req.body;

    // 🔥 CHECK IF USER ALREADY REPORTED THIS PROFILE
    const existingReport = await Models.Report.filter({
      reporter_id: reporterId,
      reported_user_id: reportedUserId,
    });

    if (existingReport.length > 0) {
      return res.status(400).json({
        error: "You have already reported this user",
      });
    }
    // Create report record
    await Models.Report.create({
      reporter_id: reporterId,
      reported_user_id: reportedUserId,
      reason: reason || "fake_account",
      status: "pending",
    });

    // Count reports for this user
    const reports = await Models.Report.filter({
      reported_user_id: reportedUserId,
    });

    // Auto-hide after 3 reports
    if (reports.length >= 3) {
      await Models.User.updateById(reportedUserId, { is_hidden: true });
    }

    res.json({
      success: true,
      message: "User reported successfully",
      totalReports: reports.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// In reportController.js
export const checkReportStatus = async (req, res) => {
  try {
    const reporterId = req.user.id;
    const reportedUserId = req.params.id;

    const existingReport = await Models.Report.filter({
      reporter_id: reporterId,
      reported_user_id: reportedUserId,
    });

    res.json({
      hasReported: existingReport.length > 0,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

export const blockUser = async (req, res) => {
  try {
    const blockerId = req.user.id;
    const { blockedId } = req.body;

    // Check if already blocked
    const existingBlock = await Models.Block.filter({
      blocker_id: blockerId,
      blocked_id: blockedId,
    });

    if (existingBlock.length > 0) {
      return res.status(400).json({ error: "User already blocked" });
    }

    // Create block record
    await Models.Block.create({
      blocker_id: blockerId,
      blocked_id: blockedId,
    });

    res.json({ success: true, message: "User blocked successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Add this to profileController.js
export const getMutualLikes = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get users I liked
    const usersILiked = await Models.ProfileLike.filter({
      likerid: userId,
    });

    // Get users who liked me
    const usersWhoLikedMe = await Models.ProfileLike.filter({
      likedid: userId,
    });
    // Find mutual likes (users who I liked AND liked me back)
    const mutualLikes = [];

    for (const myLike of usersILiked) {
      // Check if this user also liked me
      const theyLikedMe = usersWhoLikedMe.find(
        (theirLike) => theirLike.likerid === myLike.likedid
      );

      if (theyLikedMe) {
        mutualLikes.push({
          userId: myLike.likedid, // The user we mutually like each other
          iLikedThemAt: myLike.created_at,
          theyLikedMeAt: theyLikedMe.created_at,
          connectedSince: new Date(
            Math.min(
              new Date(myLike.created_at).getTime(),
              new Date(theyLikedMe.created_at).getTime()
            )
          ),
        });
      }
    }
    // Get user details for mutual likes
    const mutualUsers = await Promise.all(
      mutualLikes.map(async (mutual) => {
        try {
          const userProfile = await Models.Profile.findById(mutual.userId);
          const user = await Models.User.findById(mutual.userId);

          if (!userProfile || !user || user.is_hidden) return null;

          // Get avatar
          let avatar_url = "/rose/rose4.jpg";
          if (userProfile.photos) {
            try {
              const photos = JSON.parse(userProfile.photos);
              avatar_url = photos[0] || avatar_url;
            } catch {}
          }

          return {
            id: userProfile.id,
            name: `${userProfile.firstname} ${userProfile.lastname}`,
            age: userProfile.age,
            location: userProfile.location,
            avatar_url: avatar_url,
            connectedSince: mutual.connectedSince,
            isOnline:
              user.last_seen &&
              new Date() - new Date(user.last_seen) < 5 * 60 * 1000,
          };
        } catch (error) {
          return null;
        }
      })
    );

    // Filter out null values
    const validMutualUsers = mutualUsers.filter((user) => user !== null);

    res.json({
      success: true,
      mutualUsers: validMutualUsers,
      count: validMutualUsers.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// export const uploadPhoto = async (req, res) => {
//   try {
//     const userId = req.user.id;

//     if (!req.files || req.files.length === 0) {
//       return res.status(400).json({ error: "No files uploaded" });
//     }

//     const photoUrls = req.files.map(
//       (file) => `/uploads/${file.filename}` // ✅ ONLY THIS
//     );

//     const profile = await Models.Profile.findById(userId);

//     let photos = [];

//     try {
//       photos = JSON.parse(profile.photos || "[]");
//     } catch {
//       photos = [];
//     }

//     photos = [...photoUrls, ...photos].slice(0, 5); // 🔥 NEW FIRST

//     await Models.Profile.updateById(userId, {
//       photos: JSON.stringify(photos),
//       icon: photoUrls[0], // 🔥 newest image = icon
//     });

//     return res.json({
//       icon: photos[0],
//       photos,
//     });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: "Upload failed" });
//   }
// };


const BASE_URL = process.env.APP_PUBLIC_URL || "https://localhost:443";

export const uploadPhoto = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const photoUrls = req.files.map(
      (file) => `${BASE_URL}/uploads/${file.filename}` // ✅ FULL URL
    );

    const profile = await Models.Profile.findById(userId);

    let photos = [];

    try {
      photos = JSON.parse(profile.photos || "[]");
    } catch {
      photos = [];
    }

    // 🔥 newest first
    photos = [...photoUrls, ...photos].slice(0, 5);

    await Models.Profile.updateById(userId, {
      photos: JSON.stringify(photos),
      icon: photoUrls[0], // ✅ newest image
    });

    await Models.User.updateById(userId, {
      icon: photoUrls[0], // ✅ newest image
    });

    return res.json({
      icon: photos[0],
      photos,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Upload failed" });
  }
};
