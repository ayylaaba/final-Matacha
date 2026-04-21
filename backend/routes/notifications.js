import express from "express";
import { GetNotifications, MarkNotificationAsRead, NotificationCount } from "../controllers/notifications.js";
import { verifyToken } from "../utils/jwt.js";
const router = express.Router();

router.get('/', verifyToken, GetNotifications);
router.get('/count', verifyToken, NotificationCount);
router.put('/markasread/:id', verifyToken, MarkNotificationAsRead);

export default router;