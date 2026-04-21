import Models from '../models/Models.js';
import { io } from '../index.js';

export const Notification_types = new Map([
  ["LIKE", "Like your profile."],
  ["MATCH", "liked you back, You can now chat together!"],
  ["UNLIKE", "Unlike your profile."],
  ["PROFILE_VIEW", "View your profile."],
]);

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
        if (to_user.is_active){
            console.log(`✅ ${to_user_id} is Connected`);
            io.to(to_user.socketid).emit("new-notification", {
                    id: notification.id,
                    type: type,
                    from_userid: from_user.id,
                    from_username: from_user.username,
                    from_icon: from_user.icon,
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

                return {
                    id: notification.id,
                    from_userid: from_user.id,
                    from_username: from_user.username,
                    from_icon: from_user.icon,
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
        // console.log("Notification:::::::::: ", result[0]);
        return res.json(result);
        // return res.json([
        //     {
        //         id: 1,
        //         type: 'FRIEND_REQUEST',
        //         description: 'User JohnDoe has sent you a friend request.',
        //         from_username: 'JohnDoe',
        //         from_icon: '/1.jpg',
        //         to_user_id: this_user_id,
        //         has_read: false,
        //         date: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
        //     },
        //     {
        //         id: 2,
        //         type: 'LIKE',
        //         description: 'User JaneSmith liked your profile.',
        //         from_username: 'JaneSmith',
        //         from_icon: '/2.jpg',
        //         to_user_id: this_user_id,
        //         has_read: true,
        //         date: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        //     },
        //     {
        //         id: 3,
        //         type: 'MATCH',
        //         description: 'You and User AlexJohnson have a new match!',
        //         from_username: 'AlexJohnson',
        //         from_icon: '/3.jpg',
        //         to_user_id: this_user_id,
        //         has_read: false,
        //         date: new Date(Date.now() - 100 * 60 * 10).toISOString(),
        //     },
        //     {
        //         id: 4,
        //         type: 'LIKE',
        //         description: 'User EmilyDavis liked your profile.',
        //         from_username: 'EmilyDavis',
        //         from_icon: '/5.jpg',
        //         to_user_id: this_user_id,
        //         has_read: true,
        //         date: new Date(Date.now() - 100000 * 60 * 10).toISOString(),
        //     },
        //     {
        //         id: 5,
        //         type: 'FRIEND_REQUEST',
        //         description: 'User MichaelBrown has sent you a friend request.',
        //         from_username: 'MichaelBrown',
        //         from_icon: '/4.jpg',
        //         to_user_id: this_user_id,
        //         has_read: false,
        //         date: new Date(Date.now() - 500000 * 60 * 10).toISOString(),
        //     },
        //     {
        //         id: 6,
        //         type: 'MATCH',
        //         description: 'You and User SarahWilson have a new match!',
        //         from_username: 'SarahWilson',
        //         from_icon: '/6.jpg',
        //         to_user_id: this_user_id,
        //         has_read: true,
        //         date: new Date(Date.now() - 1000000 * 60 * 10).toISOString(),
        //     },
        //     {
        //         id: 7,
        //         type: 'LIKE',
        //         description: 'User DavidMartinez liked your profile.',
        //         from_username: 'DavidMartinez',
        //         from_icon: '/7.jpg',
        //         to_user_id: this_user_id,
        //         has_read: false,
        //         date: new Date(Date.now() - 2000000 * 60 * 10).toISOString(),
        //     },
        //     {
        //         id: 8,
        //         type: 'FRIEND_REQUEST',
        //         description: 'User LauraAnderson has sent you a friend request.',
        //         from_username: 'LauraAnderson',
        //         from_icon: '/8.jpg',
        //         to_user_id: this_user_id,
        //         has_read: false,
        //         date: new Date(Date.now() - 3000000 * 60 * 10).toISOString(),
        //     },
        //     {
        //         id: 9,
        //         type: 'MATCH',
        //         description: 'You and User DanielThomas have a new match!',
        //         from_username: 'DanielThomas',
        //         from_icon: '/9.jpg',
        //         to_user_id: this_user_id,
        //         has_read: true,
        //         date: new Date(Date.now() - 4000000 * 60 * 10).toISOString(),
        //     }
        // ]);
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