import Models from "../models/Models.js";
import { io } from "../index.js";

const BASE_URL = process.env.APP_PUBLIC_URL || "https://localhost:443";

const formatImage = (icon) => {
    if (!icon) return null;

    console.log("📸 RAW ICON:", icon);

    // already correct full URL → return it
    if (icon.startsWith("http://") || icon.startsWith("https://")) {
        console.log("✅ FULL URL, keep it:", icon);
        return icon;
    }

    // ensure it starts with /
    const cleanPath = icon.startsWith("/") ? icon : `/${icon}`;

    const finalUrl = `${BASE_URL}${cleanPath}`;

    console.log("🛠️ BUILT URL:", finalUrl);

    return finalUrl;
};

export const GetChatList = async (req, res) => {
    try{
        const this_user_id = req.user.id;

        // GET ALL CONVERSATION MESSAGES
        const conversations = await Models.Conversation.filterOr([{user2_id: this_user_id}, {user1_id: this_user_id}]);
        // GET ALL CHAT USERS WITH user_idj
        const allusers = await Promise.all(
            conversations.map(async (c) => {
                const other_user_id = c.user1_id === this_user_id ? c.user2_id : c.user1_id;
                console.log("conversation::::::::::::", c.id, other_user_id);
                const other_user = await Models.User.findById(other_user_id);
                const notreadedmessages = await Models.Message.filter({conversation_id: c.id, sender_id: other_user_id, has_read: false, })
                const messagesCount = notreadedmessages.length;
                const isfriend = (await Models.ProfileLike.filter({ likerId: this_user_id, likedId: other_user_id })).length > 0 &&
                                 (await Models.ProfileLike.filter({ likerId: other_user_id, likedId: this_user_id })).length > 0;
                const BASE_URL = process.env.APP_PUBLIC_URL || "https://localhost:443";

                return {
                    id: other_user.id,
                    username: other_user.username,
                    firstname: other_user.firstname,
                    lastname: other_user.lastname,
                    // icon: other_user.icon
                    // ? `${BASE_URL}${other_user.icon}`
                    // : null,
                    icon: formatImage(other_user.icon),
                    is_active: other_user.is_active,
                    isfriend: isfriend,
                    peerjsid: other_user.peerjsid,
                    messagesCount,
                };
            })
        );
        return res.json(allusers);
    }
    catch(e){
        console.log("Error: ", e);
        return res.status(500).send('Server error');
    }
}

export const GetMessages = async (req, res) => {
    try{
        const this_user_id = req.user.id;
        const { other_user_id } = req.params;

        //GET ALL CONVERSATION MESSAGES
        const messages = await Models.Message.filterOr([{ sender_id: this_user_id, receiver_id: other_user_id }, { sender_id: other_user_id, receiver_id: this_user_id }]);
        
        await SetMessagesAsRead({this_user_id, other_user_id});
        return res.json(messages.map((m) => {
            return {
                id: m.id,
                sender: this_user_id == m.sender_id ? "YOU" : "OTHER",
                content: m.content,
                date: m.created_at,
                read: m.has_read ? "TRUE" : "FALSE"
            }
        }));
    }
    catch(e){
        console.log("Error: ", e);
        return res.status(500).send('Server error');
    }
}

const SetMessagesAsRead = async ({this_user_id, other_user_id}) =>{    
    const conversations = await Models.Conversation.filterOr([{user1_id: this_user_id, user2_id: other_user_id}, {user1_id: other_user_id, user2_id: this_user_id}]);
    const conversation = conversations[0];
    if (!conversation)
        return
    await Models.Message.updateMany({
        where: {
            conversation_id:conversation.id,
            receiver_id: this_user_id
        },
        fields:{
            has_read: true,
        }
    });
}

const SendMessageNotification = async ({ message, from_user, to_user_id}) => {
    const to_user = await Models.User.findById(to_user_id);
    console.log("SendMessageNotification to_user:", to_user_id);
    if (to_user.is_active) {
        console.log(`✅ ${to_user_id} is Connected`);
        io.to(to_user.socketid).emit("new-message", {
            id: message.id,
            userId: from_user.id,
            username: from_user.username,
            firstname: from_user.firstname,
            lastname: from_user.lastname,
            icon: from_user.icon,
            content: message.content,
            date: message.created_at,
            read: message.has_read,
        });
        console.log(`📨 Message notification sent to User ${to_user.socketid}`);
    }
    else
    {
        console.log(`❌ ${to_user_id} is Disconnected`);
    }
}

export const CreateMessage = async (req, res) => {
    try {
        const this_user_id = req.user.id;
        const { to_user_id, content } = req.body;
        const sender_id = this_user_id;
        // CREATE CONVERSATION IF NOT EXIST
        let conversations = await Models.Conversation.filterOr([{user1_id: sender_id, user2_id: to_user_id}, {user1_id: to_user_id, user2_id: sender_id}]);
        const conversation = conversations.length ? conversations[0] : await Models.Conversation.create({ user1_id: sender_id, user2_id: to_user_id });
        // const conversation =  await Models.Conversation.create({ user1_id: sender_id, user2_id: to_user });
        // CREATE MESSAGE
        const m = await Models.Message.create({ conversation_id: conversation.id, sender_id, receiver_id: to_user_id, content });
        await SendMessageNotification({
            message: m,
            from_user: await Models.User.findById(this_user_id),
            to_user_id
        });
        return res.status(201).json({
            success: true,
            message: "Message created successfully",
            data: {
                id: m.id,
                sender: "YOU",
                content: m.content,
                date: m.created_at
            }
        });
    } catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    }
}

export const NewMessagesCount = async (req, res) => {
    try{
        const this_user_id = req.user.id;
        const AllConversations = await Models.Conversation.filterOr([{ user1_id: this_user_id}, {user2_id: this_user_id }]);
        const AllConversationsMessagesCount = await Promise.all(
            AllConversations.map(async (c) => {
                const count = (await Models.Message.filter({conversation_id: c.id, receiver_id: this_user_id, has_read: false})).length;
                return {
                    conversation_id: c.id,
                    count
                }
            }));
        const AllConversationsNewMessagesCount = AllConversationsMessagesCount.filter(item => item.count > 0);
        return res.json({count: AllConversationsNewMessagesCount.length});
        // return res.json({count: 2});
    } catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    }
}

export const NewMessagesFromUserCount = async (req, res) => {
    try{
        // const { from_user_id } = req.params;
        // const to_user_id = 1;
        // const AllMessages = await Models.Message.filter({ receiver_id: to_user_id, sender_id: from_user_id });
        // return res.json({count: AllMessages.length});
        return res.json({count: 9});
    } catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    }
}

export const MakeMessageAsRead = async (req, res) => {
    try{
        const this_user_id = req.user.id;
        const { other_user_id, msg_id } = req.params;
        
        const conversations = await Models.Conversation.filterOr([{user1_id: this_user_id, user2_id: other_user_id}, {user1_id: other_user_id, user2_id: this_user_id}]);
        const conversation = conversations[0];
        if (!conversation)
            return res.status(400).json({message: `Conversation between ${this_user_id} and ${other_user_id} Not Found`});
        console.log("id:::::::::::::::::::", conversation.id, msg_id, this_user_id, other_user_id);
        // const msg = await Models.Message.findById(msg_id);
        // if (msg.conversation_id === conversation.id && msg.receiver_id === this_user_id){
            await Models.Message.updateById(
                msg_id,
                {
                    has_read: true,
                }
            );
            const msg = await Models.Message.findById(msg_id);
            console.log("✅ msg mark as read:", msg.id, msg.content, msg.has_read);
            return res.status(204).json({message: `Message ${msg_id} Successfully Maked As Read`});
        // }
        // else
        //     return res.status(403).json({message: `You do not have access to Make message of id: ${msg_id} as Read`});
    } catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    }
}