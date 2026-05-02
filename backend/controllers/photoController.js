// import { Profile } from "../models/Profile.js";


// export const uploadPhoto = async (req, res) => {
//     try {
//       const userId = req.user.id; // from verifyToken
  
//       if (!req.files || req.files.length === 0) {
//         return res.status(400).json({ message: "No files uploaded" });
//       }
  
//       // build URLs
//       const fileUrls = req.files.map(
//         (file) => `/uploads/${file.filename}`
//       );
  
//       console.log("Uploaded files:", fileUrls);
  
//       // ✅ IMPORTANT: update profile in DB
//       // Example (adapt to your ORM / DB)
//       await Profile.update(
//         {
//           photos: fileUrls,           // store all photos
//           icon: fileUrls[0],          // first image = avatar
//         },
//         { where: { userId } }
//       );
  
//       return res.status(200).json({
//         message: "Uploaded & saved",
//         files: fileUrls,
//       });
  
//     } catch (err) {
//       console.error(err);
//       return res.status(500).json({ message: "Upload failed" });
//     }
//   };
  

// import { Profile } from "../models/Profile.js";

