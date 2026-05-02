'use client';
import React, { useEffect, useState, useContext } from "react";
import { Bell, User } from "lucide-react";
import { GlobalContext } from "../index";
// shadcn/ui components (assumes your project uses the shadcn UI folder structure)
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
// import { Separator } from "@/components/ui/separator";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { getImageUrl } from "@/utils/getImageUrl";

// Example notification type
type Notification = {
    id: number;
    from_userid: number;
    from_username: string;
    from_icon: string;
    date: string;
    type: string;
    description: string;
    read?: boolean;
};

const Loading = () => {
  return (
        <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
            {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full mb-2 rounded-md" />
            ))}
        </div>
    );
}

function typeToLabel(type: Notification["type"]) {
  switch (type) {
    case "LIKE":
      return { label: "Like", color: "bg-pink-100 text-pink-700" };
    case "MATCH":
      return { label: "Match", color: "bg-blue-100 text-blue-700" };
    case "UNLIKE":
      return { label: "Unlike", color: "bg-green-100 text-green-700" };
    case "PROFILE_VIEW":
      return { label: "Profile View", color: "bg-yellow-100 text-yellow-800" };
    default:
      return { label: "Info", color: "bg-gray-100 text-gray-700" };
  }
}

function timeAgo(iso: string) {
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff === 0) return "Now";
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function NotificationRow({ notification }: {
  notification: Notification;
}) {
    const tag = typeToLabel(notification.type);

    return (
        <div
            className={`flex items-start gap-4 p-4 hover:bg-surface-100 transition-colors ${
                notification.read ? "bg-white" : "bg-blue-100"
            }`}
        >
            <Avatar className="h-11 w-11">
                {notification.from_icon ? (
                    
                // <AvatarImage src={notification.from_icon} alt={notification.from_username} />
                <AvatarImage
                    src={getImageUrl(notification.from_icon)}
                    alt={notification.from_username}
                    onError={(e) => {
                        console.log("❌ IMAGE LOAD ERROR:", notification.from_icon);
                        (e.target as HTMLImageElement).src = "/default-avatar.png";
                    }}
                />
                ) : (
                <AvatarFallback className="flex items-center justify-center">
                    <User className="h-5 w-5" />
                </AvatarFallback>
                )}
            </Avatar>

            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Link href={`/profile/${notification.from_userid}`} className="font-medium truncate hover:text-slate-950 hover:underline">{notification.from_username}</Link>
                        <p className="text-sm text-muted-foreground truncate">{notification.description}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-md ${tag.color} ml-2`}>{tag.label}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{timeAgo(notification.date)}</span>
                </div>
            </div>
        </div>
    );
}

export default function NotificationsPage() {
    const context = useContext(GlobalContext);
    if (!context)
        throw new Error("NotificationDisplay must be used within NotificationProvider");
    const { newNotification, setNotificationsCount } = context;

    const [loading, setLoading] = useState<boolean>(true);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [filter, setFilter] = useState<string>("all");

    useEffect(() => {
        setNotificationsCount(0);
        const token = localStorage.getItem("token");
        // fetch notifications
        fetch('/api/notifications/', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        }).
        then((res) => { 
            if (!res.ok) {
                throw new Error('Failed to mark notifications as read');
            }
            return res.json();
        }).
        then((data) => {
            console.log('Notifications:', data);
            setLoading(false);
            setNotifications(data);
        }).
        catch((error) => {
            console.error('Error fetching notifications:', error);
        });
    }, []);

    const makeNotificationAsRead = (notificationId: number) => {
        const token = localStorage.getItem("token");
        fetch(`/api/notifications/markasread/${notificationId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        }).
        then((res) => { 
            if (!res.ok) {
                throw new Error('Failed to mark notification as read');
            }
            return res.json();
        }).
        then((data) => {
            console.log('Notification marked as read:', data);
        }).
        catch((error) => {
            console.error('Error marking notification as read:', error);
        });
    };

    useEffect(() => {
        if (newNotification) {
            setNotifications((prevNotifications) => [newNotification, ...prevNotifications]);
            makeNotificationAsRead(newNotification.id);
        }
    }, [newNotification]);

    // useEffect(() => {
    //     if (newNotification) {
    //         console.log("🔔 NEW NOTIFICATION:", newNotification);
    
    //         const fixedNotification = {
    //             ...newNotification,
    //             from_icon: getImageUrl(newNotification.from_icon),
    //         };
    
    //         setNotifications((prev) => [fixedNotification, ...prev]);
    
    //         makeNotificationAsRead(newNotification.id);
    //     }
    // }, [newNotification]);

    const filtered = notifications.filter((n) => (filter === "all" ? true : n.type === filter));

    return (
        <div className="h-full max-w-2xl mx-auto flex flex-col">
            <Card className="flex flex-col h-full">
                {/* Sticky Header */}
                <CardHeader className="flex items-center justify-between sticky top-0 bg-background z-10 border-b">
                <CardTitle className="flex items-center gap-3">
                    <Bell className="h-5 w-5" />
                    Notifications
                </CardTitle>

                <div className="flex items-center gap-2">
                    <Select value={filter} onValueChange={(value) => setFilter(value)}>
                    <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Filter" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="LIKE">Likes</SelectItem>
                        <SelectItem value="UNLIKE">Unlikes</SelectItem>
                        <SelectItem value="MATCH">Matches</SelectItem>
                        <SelectItem value="PROFILE_VIEW">Profile Views</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
                </CardHeader>

                {/* Scrollable Content */}
                <CardContent className="flex-1 p-0 overflow-y-auto">
                <div className="divide-y">
                    {
                        loading ? (
                            <Loading />
                        )
                        :
                        (
                            filtered.length === 0 ? (
                                <div className="p-6 text-center text-sm text-muted-foreground">
                                    No notifications
                                </div>
                            ) : (
                                filtered.map((n) => (
                                    <NotificationRow key={n.id} notification={n} />
                                ))
                            )
                        )
                    }
                </div>
                </CardContent>
            </Card>
            </div>
    );
}