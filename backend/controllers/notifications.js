import Models from '../models/Models.js';
import { io } from '../index.js';

export const Notification_types = new Map([
  ["LIKE", "Like your profile."],
  ["MATCH", "liked you back, You can now chat together!"],
  ["UNLIKE", "Unlike your profile."],
  ["PROFILE_VIEW", "View your profile."],
]);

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

export const makeNotification = async (type, from_user_id, to_user_id) => {
    try {
        // Register Notification to Database
        const notification = await Models.Notification.create({
            type: type,
            from_user_id: from_user_id,
            to_user_id: to_user_id,
        })

        console.log("New Notification Created ", notification.id);
        // Get from_user infos
        const from_user = await Models.User.findById(from_user_id);
        const to_user = await Models.User.findById(to_user_id);
        // Send Notification to Client if he is connected

        const BASE_URL = process.env.APP_PUBLIC_URL || "https://localhost:443";

        if (to_user.is_active){
            console.log(`✅ ${to_user_id} is Connected`);
            io.to(to_user.socketid).emit("new-notification", {
                    id: notification.id,
                    type: type,
                    from_userid: from_user.id,
                    from_username: from_user.username,
                    // from_icon: from_user.icon,
                    from_icon: formatImage(from_user.icon),
                    // from_icon: from_user.icon
                    // ? `${BASE_URL}${from_user.icon}`
                    // : null,
                    date: notification.created_at,
                    description: Notification_types.get(type),
                },
            );
        }
        else
            console.log(`❌ ${to_user_id} is Disconnected`);
    } catch (err) {
        console.error(err);
    }
}

export const GetNotifications = async (req, res) => {
    try {
        console.log("GetNotifications called?????????????????????????????????????????????");
        const this_user_id = req.user.id;
        const notifications = await Models.Notification.filter({ to_user_id: this_user_id }, 'created_at', 'desc');
        // console.log("notificaion: ", notifications[0]);
        
        const result = await Promise.all(
            notifications.map(async (notification) => {
                const from_user = await Models.User.findById(notification.from_user_id);
                const BASE_URL = process.env.APP_PUBLIC_URL || "https://localhost:443";

                return {
                    id: notification.id,
                    from_userid: from_user.id,
                    from_username: from_user.username,
                    from_icon: formatImage(from_user.icon),
                    date: notification.created_at,
                    type: notification.type,
                    description: Notification_types.get(notification.type),
                    read: notification.has_read,
                };
            })
        );

        await Models.Notification.updateMany({
            where: {
                to_user_id: this_user_id,
            },
            fields:{
                has_read: true,
            }
        });
        return res.json(result);

    } catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    }
}

export const MarkNotificationAsRead = async (req, res) => {
    try {
        const this_user_id = req.user.id;
        const notification_id = req.params.id;

        console.log("MarkNotificationAsRead called for notification ID:", notification_id);

        const notification = await Models.Notification.findById(notification_id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        if (notification.to_user_id !== this_user_id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        // await Models.Notification.updateById(
        //     notification.id,
        //     { has_read: true },
        // );
        return res.json({ message: 'Notification marked as read' });
    } catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    }
}

export const NotificationCount = async (req, res) => {
    try {
        console.log("NotificationCount called");
        const this_user_id = req.user.id;
        const notifications = await Models.Notification.filter({
            to_user_id: this_user_id,
            has_read: false,
        });
        console.log("Unread notifications count: ", notifications.length);
        return res.json({ count: notifications.length });
    } catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    }
}