import Models from "../models/Models.js";
import {
  getOnlineStatus,
  checkConnectionStatus,
} from "../utils/onlineStatus.js";

// Calculate fame rating
const calculateFameRating = (profile) => {
  // Normalize values (you can adjust these max values based on your app)
  const maxViews = 1000; // Maximum expected views
  const maxLikes = 500; // Maximum expected likes

  // Calculate scores (0 to 1)
  const viewsScore = Math.min(profile.profileviews / maxViews, 1);
  const likesScore = Math.min(profile.profilelikes / maxLikes, 1);
  const completenessScore = profile.isProfileComplete ? 1 : 0.5; // Adjust as needed

  // Apply weights and scale to 5
  const fameRating =
    (viewsScore * 0.3 + likesScore * 0.5 + completenessScore * 0.2) * 5;
  const res = Number(Math.min(fameRating, 5).toFixed(1));
  return Number(Math.min(fameRating, 5).toFixed(1)); // Cap at 5
};

// export const GetProfile = async (req, res) => {
//   try {
//     // id with jwt
//     const id = req.params.id; // or req.params.id if passed as URL param
//     const userId = req.user.id;

//     if (!id) {
//       return res.status(400).send("Id is required");
//     }

//     const profile = await Models.Profile.findById(id);
//     if (!profile) {
//       return res.status(404).send("Profile not founddd ------------------- ");
//     }

//     // Only parse if it's a valid JSON string
//     try {
//       profile.photos =
//         typeof profile.photos === "string"
//           ? JSON.parse(profile.photos)
//           : profile.photos || [];
//     } catch (err) {
//       profile.photos = []; // fallback if stored value is not valid JSON
//     }

//     try {
//       profile.interests =
//         typeof profile.interests === "string"
//           ? JSON.parse(profile.interests)
//           : profile.interests || [];
//     } catch {
//       profile.interests = [];
//     }
//     profile.famerating = calculateFameRating(profile);

//     // Check if user is hidden/banned
//     const user = await Models.User.findById(id);
//     if (user.is_hidden) {
//       return res.status(404).send("Profile not available");
//     }
//     // 🔥 GET USER ONLINE STATUS
//     const onlineStatus = getOnlineStatus(user);
//     // Add connection status and online status to profile response
//     const profileWithStatus = {
//       ...profile,
//       isOnline: onlineStatus.isOnline, // 🔥 ADD ONLINE STATUS
//       lastSeen: onlineStatus.lastSeen, // 🔥 ADD LAST SEEN
//       onlineStatus: onlineStatus.status, // 🔥 ADD FORMATTED STATUS
//     };

//     res.status(200).json(profileWithStatus);
//   } catch (err) {
//     res.status(500).send("Server error");
//   }
// };

const BASE_URL = process.env.APP_PUBLIC_URL || "https://localhost:443";

export const GetProfile = async (req, res) => {
  try {
    const id = req.params.id;
    const userId = req.user.id;

    if (!id) {
      return res.status(400).send("Id is required");
    }

    const profile = await Models.Profile.findById(id);

    if (!profile) {
      return res.status(404).send("Profile not found");
    }

    // ✅ Parse photos safely
    let photos = [];
    try {
      photos =
        typeof profile.photos === "string"
          ? JSON.parse(profile.photos)
          : profile.photos || [];
    } catch {
      photos = [];
    }

    // ✅ 🔥 IMPORTANT: convert to FULL URL
    photos = photos.map((photo) => {
      if (!photo) return "";
      return photo.startsWith("http")
        ? photo
        : `${BASE_URL}${photo}`;
    });

    // ✅ Fix icon too
    let icon = profile.icon;
    if (icon && !icon.startsWith("http")) {
      icon = `${BASE_URL}${icon}`;
    }

    // ✅ Parse interests
    let interests = [];
    try {
      interests =
        typeof profile.interests === "string"
          ? JSON.parse(profile.interests)
          : profile.interests || [];
    } catch {
      interests = [];
    }

    // ✅ Calculate fame
    const famerating = calculateFameRating(profile);

    // ✅ Check hidden user
    const user = await Models.User.findById(id);
    if (user.is_hidden) {
      return res.status(404).send("Profile not available");
    }

    // ✅ Online status
    const onlineStatus = getOnlineStatus(user);

    // ✅ FINAL RESPONSE
    const profileWithStatus = {
      ...profile,

      photos,        // ✅ fixed photos
      icon,          // ✅ fixed icon
      interests,
      famerating,

      isOnline: onlineStatus.isOnline,
      lastSeen: onlineStatus.lastSeen,
      onlineStatus: onlineStatus.status,
    };

    return res.status(200).json(profileWithStatus);

  } catch (err) {
    console.error("GetProfile error:", err);
    return res.status(500).send("Server error");
  }
};

export const PostProfile = async (req, res) => {
  const userId = req.user.id; // or req.user.id if you have auth middleware
  try {
    // Validate input
    const {
      id,
      email,
      firstname,
      lastname,
      age,
      lat,
      lng,
      city,
      country,
      gender,
      preferences,
      interests,
      photos,
      biography,
    } = req.body;
    
    console.log("📥 PostProfile called with body:", req.body);

    const location = await Models.Location.create({
        latitude: lat,
        longitude: lng,
        city: city,
        country: country,
    });
  
    console.log("📍 Location created with ID:", location.id);
    await Models.User.updateById(userId, 
      {
        location: location.id,
        firstname: firstname,
        lastname: lastname,
        icon: photos?.[0] || "",
        age: age,
      });
      
    if (!email) {
      console.log("❌ Email is missing");
      return res.status(400).json({
        error: "MISSING_EMAIL",
        message: "First name is required",
      });
    }
    if (!firstname) {
      console.log("❌ First name is missing");
      return res.status(400).json({
        error: "MISSING_FIRSTNAME",
        message: "First name is required",
      });
    }
    if (!lastname) {
      console.log("❌ Last name is missing");
      return res.status(400).json({
        error: "MISSING_LASTNAME",
        message: "Last name is required",
      });
    }
    if (!age || isNaN(age)) {
      console.log("❌ Age is missing or invalid");
      return res.status(400).json({
        error: "INVALID_AGE",
        message: "Age is required and must be a number",
      });
    }
    if (!location) {
      console.log("❌ Location is missing");
      return res.status(400).json({
        error: "MISSING_LOCATION",
        message: "Location is required",
      });
    }
    if (!gender) {
      console.log("❌ Gender are missing")
      return res.status(400).json({
        error: "MISSING_GENDER",
        message: "Gender are required",
      });
    }
    if (!preferences) {
      console.log("❌ Preferences are missing");
      return res.status(400).json({
        error: "MISSING_PREFERENCES",
        message: "Preferences are required",
      });
    }
    if (!Array.isArray(interests)) {
      console.log("❌ Interests is not an array");
      return res.status(400).json({
        error: "INVALID_INTERESTS",
        message: "Interests must be an array",
      });
    }

    const safePhotos = Array.isArray(photos) ? photos : [];

    if (!biography) {
      console.log("❌ Biography is missing");
      return res.status(400).json({
        error: "MISSING_BIOGRAPHY",
        message: "Biography is required",
      });
    }

    console.log("✅ All required fields are present. Creating profile...");
    const newProfile = await Models.Profile.create({
      id: userId, //  ✅ make profile ID same as user ID
      email,
      firstname: firstname,
      lastname: lastname,
      age,
      gender,
      preferences,
      interests: JSON.stringify(interests || []), // ✅ same as photos
      photos: JSON.stringify(photos || []),
      biography,
      // icon: photos?.[0] || "",   // ✅ ADD THIS
      icon: safePhotos[0] || "",
    });

    console.log("✅ Profile created with ID:", newProfile.id);
    if (userId) {
      // await Models.Profile.updateById(userId, { '"isProfileComplete"': true });
      await Models.User.updateById(userId, { isProfileComplete: true });
    }

    console.log("✅ User profile marked as complete for user ID:", userId);
    // Send success response
    res.status(201).json({
      message: "Profile created successfully",
      profile: newProfile,
    });
  } catch (err) {
    console.error("❌ PostProfile error:", err);
  
    // PostgreSQL known errors
    if (err.code === "23505") {
      return res.status(409).json({
        error: "DUPLICATE_KEY",
        message: err.detail || "Duplicate value found",
      });
    }
  
    if (err.code === "23502") {
      return res.status(400).json({
        error: "MISSING_FIELD",
        message: err.message,
      });
    }
  
    // fallback
    return res.status(500).json({
      error: "SERVER_ERROR",
      message: err.message || "Internal server error",
    });
  }
};

export const UpdateProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!id) return res.status(400).send("User ID is required");

    // Extract location data (these don't belong in profiles table)
    const { lat, lng, city, country, ...profileUpdates } = updates;

    // Update location if provided
    if (lat && lng) {
      const user = await Models.User.findById(id);
      if (user && user.location) {
        await Models.Location.updateById(user.location, {
          latitude: lat,
          longitude: lng,
          city: city,
          country: country,
        });
      }
    }

    // Stringify arrays for profile
    if (Array.isArray(profileUpdates.interests))
      profileUpdates.interests = JSON.stringify(profileUpdates.interests);
    if (Array.isArray(profileUpdates.photos))
      profileUpdates.photos = JSON.stringify(profileUpdates.photos);

    // Update only profile fields (remove location fields)
    const updatedProfile = await Models.Profile.updateById(id, profileUpdates);

    return res.status(200).json({
      message: "Profile updated successfully",
      profile: updatedProfile,
    });
  } catch (err) {
    return res.status(500).send("Server error");
  }
};

export const GetAllProfiles = async (req, res) => {
  try {
    const userId = req.user.id; // Get current user ID from JWT

    // ✅ FIX: Use all() instead of findAll()
    const allProfiles = await Models.Profile.all();

    if (!allProfiles || allProfiles.length === 0) {
      return res.status(404).json({ message: "No profiles found" });
    }
    // Process each profile
    const processedProfiles = await Promise.all(
      allProfiles.map(async (profile) => {
        // Skip the current user's own profile
        if (profile.id === userId) {
          return null;
        }

        // Parse photos and interests if they are stored as JSON strings
        try {
          profile.photos =
            typeof profile.photos === "string"
              ? JSON.parse(profile.photos)
              : profile.photos || [];
        } catch (err) {
          profile.photos = [];
        }

        try {
          profile.interests =
            typeof profile.interests === "string"
              ? JSON.parse(profile.interests)
              : profile.interests || [];
        } catch {
          profile.interests = [];
        }

        // Calculate fame rating
        profile.famerating = calculateFameRating(profile);

        // Check if user is hidden/banned
        const user = await Models.User.findById(profile.id);
        if (user && user.is_hidden) {
          return null;
        }

        // Get online status
        const onlineStatus = getOnlineStatus(user);
        
        return {
          ...profile,
          isOnline: onlineStatus.isOnline,
          lastSeen: onlineStatus.lastSeen,
          onlineStatus: onlineStatus.status,
        };
      })
    );

    // Filter out null values (own profile and hidden profiles)
    const filteredProfiles = processedProfiles.filter(profile => profile !== null);

    res.status(200).json({
      message: "Profiles retrieved successfully",
      count: filteredProfiles.length,
      profiles: filteredProfiles
    });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
