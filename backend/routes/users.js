import express from "express";
import { GetUser, FindUsersByQuery, SetPeerjsId, GetUserById, GetMyInfos, GetLikedUsers, GetLikerUsers,GetAllUsers} from "../controllers/users.js"
import { verifyToken } from "../utils/jwt.js";
import { EnsureMinimumUsers } from "../controllers/users.js";

const router = express.Router();

router.use(EnsureMinimumUsers);

// router.post('/', PostUser);
router.get('/', GetUser);
router.get('/all', verifyToken, GetAllUsers);
router.get('/likedusers', verifyToken, GetLikedUsers);
router.get('/likerusers', verifyToken, GetLikerUsers);
router.get('/me', verifyToken, GetMyInfos);
router.put('/setpeerjsid/', verifyToken, SetPeerjsId);
router.get('/finduser/:query', verifyToken, FindUsersByQuery);
// router.get('/suggestedusers', verifyToken, GetSuggestedUsers);.
router.get('/:id', verifyToken, GetUserById);

export default router;