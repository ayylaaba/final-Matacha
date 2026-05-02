import express from "express";
import {PostProfile, GetProfile, UpdateProfile,GetAllProfiles} from "../controllers/profile.js"
import { verifyToken } from "../utils/jwt.js";
import { addProfileView,getMutualLikes, addProfileLike, removeProfileLike, uploadPhoto , getProfileViewers, getProfileLikers, checkProfileStatus} from "../controllers/profileController.js";
import { upload } from "../multer.js";

const router = express.Router();

// router.post("/uploadPhotos", upload.array("photos", 5), uploadPhoto);
router.post(
    "/uploadPhotos",
    verifyToken,
    upload.array("photos", 5),
    uploadPhoto
  );
  

// post profile
router.post('/postProfile', verifyToken, PostProfile);

// get profile
router.get('/:id', verifyToken, GetProfile);

// update profile
router.put('/update/:id', verifyToken, UpdateProfile);

// View a profile
router.post("/view", verifyToken, addProfileView);

// Like a profile  
router.post("/like",verifyToken, addProfileLike);
  
// Unlike a profile
router.post("/unlike", verifyToken, removeProfileLike);

// Get profile viewers
router.get("/:id/viewers", verifyToken, getProfileViewers); 

// Get profile likes - Optional, can be implemented similarly
router.get("/:id/likers", verifyToken, getProfileLikers);

// Check profile status
router.get("/check-status/:id", verifyToken, checkProfileStatus);

router.get('/', verifyToken, GetAllProfiles);  // Add this route

// Get mutual likes
router.get("/matches/mutual", verifyToken, getMutualLikes);

export default router;
