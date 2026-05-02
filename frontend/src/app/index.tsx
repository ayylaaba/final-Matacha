"use client";

import React, { useState, useEffect, createContext } from "react";
import { Toaster } from "sonner";

import LeftSideNavbar from "@/components/Home/LeftSideNavbar/LeftSideNavbar";
import { toast } from "sonner";
import Image from 'next/image'
import { usePathname, useRouter } from "next/navigation";
import { NotificationInterface } from "@/components/Notifications/Notifaction"
import SearchBar from "@/components/Search/Search"
import { HeartHandshake } from "lucide-react"
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import io from "socket.io-client";
import VideoCallComponent from "@/components/VideoCall/VideoCallComponent";

import { getImageUrl } from "@/utils/getImageUrl";


interface MessageNotificationInterface {
    id: number
    userId: number
    username: string
    firstname: string
    lastname: string
    icon: string
    content: string
    date: Date
    read: boolean
}

type NotificationInterface = {
    id: number;
    from_username: string;
    from_icon: string;
    date: string;
    type: string;
    description: string;
    read?: boolean;
};

export interface GlobalContextType {
    this_user: any | null;
    newMessageNotification: MessageNotificationInterface | null;
    setNewMessage: (value: MessageNotificationInterface) => void;
    newNotification: NotificationInterface | null;
    setNewNotification: (value: NotificationInterface) => void;
    AllMessagesCount: number;
    setAllMessagesCount: React.Dispatch<React.SetStateAction<number>>;
    notificationsCount: number;
    setNotificationsCount: React.Dispatch<React.SetStateAction<number>>;
    remoteUser: any | null;
    setremoteUser: React.Dispatch<React.SetStateAction<any | null>>;
    socket: any;
}

export const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const LoginContext = createContext<{
    isLogin: boolean;
    setisLogin: React.Dispatch<React.SetStateAction<boolean>>;
}>({
    isLogin: false,
    setisLogin: () => { },
});

type ProfileProps = {
    id: number
    username: string
    imageUrl: string
}

export function ProfileAvatar({ id, username, imageUrl }: ProfileProps) {
    const initials = username
        ?.split(" ")
        .map((n) => n[0]?.toUpperCase())
        .join("");

    return (
        <div className="hidden md:flex gap-2 items-center p-3 transition-colors">
            {/* Username */}
            <span className="text-lg font-medium text-black">
                {username}
            </span>

            {/* Avatar on right */}
            <Avatar className="h-10 w-10">
                <Link href={`/profile/${id}`}>
                    <AvatarImage src={imageUrl} alt={username} />
                    
                </Link>
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {initials}
                </AvatarFallback>
            </Avatar>
        </div>
    );
}

// function TopNavbar({ this_user }: { this_user: any | null }) {
function TopNavbar({ this_user, profileIcon }: { this_user: any | null; profileIcon: string }) {
    return (
        <div className="flex flex-col md:flex-row items-center">
            <div className="hidden md:flex font-bold text-lg cursor-pointer">
                <Link href="/home" className="flex items-center space-x-2">
                    M3A
                    <HeartHandshake className="w-12 h-12 text-rose-400 hover:text-rose-600" />
                    M3A
                </Link>
            </div>
            <SearchBar />
            {/* <ProfileAvatar
                id={this_user?.id}
                username={this_user?.username}
                imageUrl={profileIcon}
            /> */}
            <ProfileAvatar
                id={this_user?.id}
                username={`${this_user?.firstname ?? ""} ${this_user?.lastname ?? ""}`}
                imageUrl={this_user?.icon}
                // imageUrl={`${this_user?.icon}?t=${Date.now()}`}
            />
        </div>
    )
}

const App: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const path = usePathname();

    const internalpaths = [
        "/home",
        "/map",
        "/friends",
        "/chat",
        "/profile",
        "/notifications",
        "/edit",
    ];

    const isInternal = internalpaths.some(p => path.startsWith(p));

    if (isInternal) {
        return <HomeComponents>{children}</HomeComponents>;
    }

    return <>{children}</>;

}

const HomeComponents: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const path = usePathname();
    const [this_user, setthis_user] = useState<any>(null);
    const [profileIcon, setProfileIcon] = useState<string>("");
    const [remoteUser, setremoteUser] = useState<number | null>(null);
    const [AllMessagesCount, setAllMessagesCount] = useState<number>(0);
    const [notificationsCount, setNotificationsCount] = useState<number>(0);
    const [newMessageNotification, setNewMessage] = useState<MessageNotificationInterface | null>(null);
    const [newNotification, setNewNotification] = useState<NotificationInterface | null>(null);
    const [socket, setSocket] = useState<any>(null);
    const [isProfileComplete, setIsProfileComplete] = useState<boolean>(false);
    const [isCheckingProfile, setIsCheckingProfile] = useState<boolean>(true);
    const router = useRouter(); // Initialize the router

    useEffect(() => {
        const handleProfileUpdate = (event: any) => {
          const newIcon = event.detail?.icon;
      
          if (!newIcon) return;
      
          setthis_user((prev: any) => ({
            ...prev,
            icon: newIcon,
          }));
        };
      
        window.addEventListener("profileUpdated", handleProfileUpdate);
      
        return () => {
          window.removeEventListener("profileUpdated", handleProfileUpdate);
        };
      }, []);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const userIdFromUrl = params.get("userId");

        if (userIdFromUrl) {
            console.log("Saving OAuth userId:", userIdFromUrl);
            localStorage.setItem("userId", userIdFromUrl);
        }
    }, []);

    useEffect(() => {
        console.log("🔄 Checking profile completion status...");

        const authPages = ['/login', '/register', '/verify-email', '/forgot-password', '/reset-password'];

        if (authPages.includes(path)) {
            console.log('On auth page, skipping profile check');
            setIsCheckingProfile(false);
            return;
        }

        const checkProfileStatus = async () => {
            try {
                setIsCheckingProfile(true); // ✅ Start loading

                let userId = localStorage.getItem("userId");

                if (!userId) {
                    const params = new URLSearchParams(window.location.search);
                    userId = params.get("userId");

                    if (userId) {
                        localStorage.setItem("userId", userId);
                    }
                }

                if (!userId) {
                    router.push("/login");
                    setIsCheckingProfile(false);
                    return;
                }

                const userRes = await fetch(`/api/users/${userId}`);

                if (!userRes || !userRes.ok) {
                    console.log("❌ Failed to fetch user data");
                    setIsProfileComplete(false);
                    setIsCheckingProfile(false);
                    return;
                }

                const userData = await userRes.json();
                console.log("📊 User data received in checkProfileStatus:", userData);

                const profileComplete = userData.isProfileComplete === true;
                console.log("✅ Setting isProfileComplete to:", profileComplete);

                setIsProfileComplete(profileComplete);
                setIsCheckingProfile(false); // ✅ End loading

            } catch (error) {
                console.error("❌ Error in checkProfileStatus:", error);
                setIsProfileComplete(false);
                setIsCheckingProfile(false);
            }
        };

        checkProfileStatus();
    }, [path, router]);
    const NewNotificationtoast = (data: NotificationInterface) => {
        console.log("Preparing to show notification toast with data:", data);
        console.log("Resolved icon URL:", getImageUrl(data.from_icon));
        const imageUrl = getImageUrl(data.from_icon);

        // toast(
        //     <div className="flex justify-between items-start gap-3">
        //         {/* Avatar / Icon */}
        //         {/* <Image */}
        //         <img
        //             height={48}
        //             width={48}
        //             alt="testUser"
        //             className="w-12 h-12 rounded-full object-cover"
        //             src={getImageUrl(data.from_icon) || "/default-avatar.png"}
        //             onError={(e) => {
        //                 console.log("❌ TOAST IMAGE ERROR:", data.from_icon);
        //                 (e.currentTarget as HTMLImageElement).src = "/default-avatar.png";
        //             }}
        //         />

        //         {/* Content */}
        //         <div className="flex-1">
        //             <h4 className="font-semibold text-lg">{data.type}</h4>
        //             <span className="font-medium">{data.from_username}</span>
        //             <p className="text-xs text-gray-500">{data.description}</p>
        //         </div>
        //     </div>
        // );
        toast(
            <div className="flex gap-3 items-start">
                <img
                    src={imageUrl || "/default-avatar.png"}
                    alt="user"
                    className="w-12 h-12 rounded-full object-cover"
                    onError={(e) => {
                        console.log("❌ IMAGE FAILED:", imageUrl);
                        (e.currentTarget as HTMLImageElement).src = "/default-avatar.png";
                    }}
                />
    
                <div>
                    <h4 className="font-semibold">{data.type}</h4>
                    <p className="text-sm">{data.from_username}</p>
                    <p className="text-xs text-gray-500">{data.description}</p>
                </div>
            </div>
        );
    }

    const NewMessagetoast = (newMessageNotification: any) => {
        toast.custom(
            (t) => (
                <Link
                    href={`/chat?friendId=${newMessageNotification.userId}`}
                    onClick={() => toast.dismiss(t.id)} // dismiss on click
                    className="group flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-background p-4 shadow-lg hover:bg-muted/70 transition-all duration-200"
                >
                    {/* Avatar */}
                    <div className="relative h-12 w-12 flex-shrink-0">
                        <img
                            src={newMessageNotification.icon}
                            alt={newMessageNotification.username}
                            fill
                            className="rounded-full object-cover"
                        />
                    </div>

                    {/* Message info */}
                    <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-foreground">💬 New Message</h4>
                        <span className="block font-medium text-sm truncate text-foreground/80">
                            {newMessageNotification.username}
                        </span>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                            {newMessageNotification.content}
                        </p>
                    </div>
                </Link>
            ),
            {
                duration: 4000,
                id: `message-${newMessageNotification.userId}`,
            }
        );
    }

    const fetchNewMessagesCount = () => {
        const token = localStorage.getItem("token");
        fetch(`/api/chat/NewMessagesCount/`, {
            method: "GET",
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch messages")
                return res.json()
            })
            .then((data) => {
                console.log(data);
                setAllMessagesCount(data.count);
            })
            .catch((err) => {
                console.error("Error fetching messages:", err)
            })
    }

    const fetchNotificationsCount = () => {
        const token = localStorage.getItem("token");

        fetch("/api/notifications/count", {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json(); // or response.text() if it's not JSON
            })
            .then((data) => {
                console.log("Notifications count data:", data);
                setNotificationsCount(data.count)
            })
            .catch((error) => {
                console.error("❌ Fetch error:", error);
            });
    }

    useEffect(() => {
        if (newMessageNotification) {
            if (path !== "/chat") {
                console.log("fetch new messages count");
                NewMessagetoast(newMessageNotification);
            }
            fetchNewMessagesCount();
        }
    }, [newMessageNotification]);

    useEffect(() => {
        if (newNotification) {
            if (path !== "/notifications") {
                NewNotificationtoast(newNotification);
                setNotificationsCount((prev) => prev + 1);
            }
        }
    }, [newNotification]);

    useEffect(() => {
        console.log("Rendering /edit with layout for profile editing ...", isProfileComplete, path);
        try {
            console.log("user id localstorage:", localStorage.getItem("userId"));
            const token = localStorage.getItem("token");

            if (!token) {
                console.log("⚠️ No token found, skipping socket connection");
                return;
            }

            const socket = io(process.env.NEXT_PUBLIC_APP_URL as string, {
                transports: ["websocket"],
                auth: { token },
            });

            socket.on("connect", () => {
                console.log("✅ Socket.io Connected:", socket.id);
            });

            socket.on("connect_error", (err) => {
                console.error("❌ Socket connection error:", err.message);
            });


            socket.on("connect", () => console.log("✅ Socket.io Connected:", socket.id));
            socket.on("connect_error", err => console.error("❌ Connection error:", err.message));

            socket.on("new-message", (data) => {
                console.log("📨 New message received:", data);
                setNewMessage(data);
            });

            socket.on("new-notification", (data) => {
                console.log("📨 New notification received:", data);
                // setNewNotification(data);
                const fixed = {
                    ...data,
                    from_icon: getImageUrl(data.from_icon),
                };
                setNewNotification(fixed);
            });

            socket.on("disconnect", () => {
                console.log("❌ Disconnected from server");
            });

            fetch(`/api/users/me`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
            })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(async (data) => {
                const profileRes = await fetch(`/api/profile/${data.id}`);
                console.log("User data:", data);
                console.log("Profile response:", profileRes);
                console.log("---------------------------------------");
                let profileIcon = "";
                const profileUsername = `${data.firstname ?? ""} ${data.lastname ?? ""}`;

                if (profileRes.ok) {
                    const profileData = await profileRes.json();
                    console.log("✅ Profile data fetched successfully", profileData);
                    let rawIcon = profileData.icon || profileData.photos?.[0] || "";
                    rawIcon = rawIcon;
                    // const cachedIcon = localStorage.getItem("userIcon");
                    // profileIcon = cachedIcon || rawIcon;
                    profileIcon = rawIcon;
                    localStorage.setItem("userIcon", rawIcon);
                }

                setthis_user({
                    ...data,
                    username: profileUsername,
                    icon: profileIcon,
                });

                console.log("===================??? TOPNAV ICON:", this_user?.icon);
            })
            .catch((error) => {
                console.error("❌ Fetch error:", error);
            });

            setSocket(socket);
            fetchNewMessagesCount();
            // Notifications
            fetchNotificationsCount();
        } catch (error) {
            console.error("Socket connection error:", error);
        }
    }, []);

    // 🔥 KEY FIX: If we're on the edit page, render ONLY the edit page without any layout
    if (path === '/edit') {
        console.log("🔄 /edit route detected");
        console.log("isProfileComplete:", isProfileComplete);
        console.log("path:", path);
        // If profile is NOT complete → first-time setup → no layout
        if (!isProfileComplete) {
            console.log("🚫 No layout - first time setup");
            return <>{children}</>; // No layout for first-time setup
        }
        console.log("✅ With layout - editing existing profile");
    }

    return (
        <GlobalContext.Provider value={{ this_user, newMessageNotification, setAllMessagesCount, AllMessagesCount, setNewMessage, remoteUser, setremoteUser, socket, notificationsCount, setNotificationsCount, newNotification, setNewNotification }}>
            <main className="relative h-screen overflow-y-scroll flex flex-col gap-4 md:gap-12 p-2 md:p-8">
                {/* <TopNavbar this_user={this_user} /> */}
                <TopNavbar this_user={this_user} profileIcon={this_user?.icon} />
                <div className="relative h-full overflow-y-scroll flex flex-col md:flex-row gap-4 md:gap-12">
                    <aside className="sticky top-2 md:static h-auto md:h-full w-full md:w-16 flex md:flex-col items-center justify-center z-40">
                        <LeftSideNavbar />
                    </aside>
                    <div className="h-full w-full overflow-y-scroll">
                        {children}
                    </div>
                </div>
                <Toaster richColors position="bottom-right" closeButton />
                {/* <Notifications notifications={notifications} /> */}
                <VideoCallComponent />
            </main>
        </GlobalContext.Provider>
    );
};

export default App;