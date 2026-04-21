import express from "express";
import { GetMessages,
    CreateMessage,
    NewMessagesCount,
    NewMessagesFromUserCount,
    GetChatList,
    MakeMessageAsRead
} from "../controllers/chat.js"

const router = express.Router();

router.post('/', CreateMessage);
router.get('/chatlist', GetChatList);
router.get('/NewMessagesCount', NewMessagesCount);
router.get('/NewMessagesFromUserCount/:from_user_id', NewMessagesFromUserCount);
router.get('/:other_user_id', GetMessages);
router.put('/MakeMsgAsRead/:other_user_id/:msg_id', MakeMessageAsRead)

export default router;