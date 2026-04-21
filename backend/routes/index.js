import express from "express";
import usersRouter from "./users.js";
import profileRouter from "./profile.js";
import { handeleRegister, handleLogin, handleLogout,verifyEmail, requestPasswordReset, resetPassword } from "../controllers/authen.js"; // Import all handlers
import notificationsRouter from "./notifications.js";
import chatRouter from "./chat.js"
import researchRouter from "./research.js"
// import profileRoutes from "./profile.js";
import { verifyToken, redirectIfAuthenticated,checkAuth } from "../utils/jwt.js";
import { reportFakeAccount,checkReportStatus, blockUser} from "../controllers/profileController.js";

const router = express.Router();

router.use("/users", usersRouter);
router.use("/profile", profileRouter); // questionable why we add api like this api/profile/profile
router.use("/notifications", notificationsRouter);
router.post("/register", handeleRegister); // Assuming handleRegister is defined elsewhere
router.post("/login",redirectIfAuthenticated, handleLogin); // Assuming handleLogin is defined elsewhere
router.get("/check-auth", (req, res) => {
  checkAuth(req, res); // That's it! checkAuth handles the response
});
router.post("/logout", handleLogout); // Assuming handleLogout is defined elsewhere
router.use("/chat", verifyToken, chatRouter);
router.use("/research", verifyToken, researchRouter);
router.post("/reports/fake-account", verifyToken, reportFakeAccount);
router.get("/reports/check-status/:id", verifyToken, checkReportStatus);
router.post("/users/block", verifyToken, blockUser);
router.post("/verify-email", verifyEmail);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

export default router;