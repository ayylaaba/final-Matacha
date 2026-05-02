"use client";
import React, { useState, useEffect, useRef, useContext, use } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { GlobalContext } from "@/app/index";
import { MessageCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, Phone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"


export type MessageInterface = {
    id: number
    sender: string
    content: string
    date: Date
    read: boolean
}

interface FriendInterface {
    id: number
    username: string
    firstname: string
    lastname: string
    icon: string
    messagesCount: number
    peerjsid: string
    isactive: boolean
}

function ChatArea ({ friends, setFriends, friend }: { friends: FriendInterface[]; setFriends: React.Dispatch<React.SetStateAction<FriendInterface[]>>; friend: FriendInterface | null }){
    const context = useContext(GlobalContext);
    if (!context) throw new Error("NotificationDisplay must be used within NotificationProvider");

    const { newNotification, newMessageNotification, setremoteUser, this_user, socket } = context;
    const [loading, setLoading] = useState(true);
    const [messages, setMessages] = useState<MessageInterface[]>([])
    const [input, setInput] = useState("");
    const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (
            newMessageNotification &&
            friend?.id === newMessageNotification.userId
        ) {
            setMessages((prev) => [
                ...prev,
                {
                    id: newMessageNotification.id,
                    sender: "OTHER",
                    content: newMessageNotification.content,
                    date: newMessageNotification.date,
                    read: newMessageNotification.read,
                },
            ]);
            const token = localStorage.getItem("token");

            fetch(`/api/chat/MakeMsgAsRead/${friend.id}/${newMessageNotification.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({
                    to_user_id: friend?.id,
                    content: input
                })
            })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                console.log("✅ Message marked as read");
            })
            .catch((error) => {
                console.error("❌ Fetch error:", error);
            });
            console.log("new fetch count : ", newMessageNotification.content);
        }
    }, [newMessageNotification]);

    useEffect(() => {
        if (newNotification) {
            if (newNotification.type === "UNLIKE") {
                // check if friend exist in friends list
                if (friends.find(f => f.id === newNotification.from_userid)){
                    setFriends((prevFriends) =>
                        prevFriends.map((friend) =>
                            friend.id === newNotification.from_userid
                                ? { ...friend, isfriend: false }
                                : friend
                        )
                    );
                }
            }
        }
    }, [newNotification]);

    const fetchMessages = async (friend: FriendInterface) => {
        console.log("fetchMessages called");
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`/api/chat/${friend.id}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!res.ok) {
                throw new Error("Failed to fetch messages");
            }

            const data = await res.json();

            setMessages(data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching messages:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (friend && this_user) {
            fetchMessages(friend);
            setInput(`from ${this_user.username} to ${friend.username}`);
        }
    }, [friend, this_user]);

    // Auto-scroll when messages change
    useEffect(() => {
        if (endOfMessagesRef.current) {
            endOfMessagesRef.current.scrollIntoView({  });
        }
    }, [messages]);

    const sendMessage = async () => {
        // if (!input.trim()) return
        try{
            // setInput("");
            const token = localStorage.getItem("token");

            const res = await fetch(`/api/chat/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({
                    to_user_id: friend?.id,
                    content: input
                })
            });
            if (!res.ok) {
                throw new Error("Failed to fetch messages");
            }
            const data = await res.json();
            setMessages([...messages, data.data]);
            setFriends((prev) => {
                // Find the friend to move
                // const updated = prev.map((friend) =>
                //     friend.id === friend.id
                //     ? { ...friend, messagesCount: friend.messagesCount + 1 }
                //     : friend
                // );

                // Move that friend to the start of the list
                const target = prev.find(f => f.id === friend?.id);
                const others = prev.filter(f => f.id !== friend?.id);

                return target ? [target, ...others] : prev;
            });
        }
        catch(e){
            console.log("Error:", e)
        }
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        socket.emit("Chat-Typing", { to_user_id: friend?.id, from_user_id: this_user.id });
        setInput(e.target.value);
    }

    return (
        <div className="w-full h-full flex flex-col border rounded-lg p-2">
            {
                friend ? (
                    <>
                        {
                            loading ?
                            (
                                <div className="flex flex-col flex-1 no-scrollbar space-y-2">
                                    {[...Array(3)].map((_, i) => (
                                        <Skeleton
                                        key={i}
                                        className={`h-11 w-1/2 ${
                                            i % 2 === 0 ? "self-end" : "self-start"
                                        }`}
                                        />
                                    ))}
                                </div>
                            )
                            :
                            (
                                <div className="flex-1 overflow-y-auto space-y-2 mb-3 no-scrollbar">
                                    {
                                        messages.length === 0 ?
                                        (
                                            <div className="flex flex-col items-center justify-center h-full text-center p-6">
                                                <h2 className="text-lg font-semibold text-gray-700">No Conversation Between You and "{friend.firstname} {friend.lastname}"</h2>
                                                <p className="text-gray-500 mt-2 max-w-xs">
                                                    Send a Message to start chatting.
                                                </p>
                                            </div>
                                        )
                                        :
                                        (
                                            messages.map((msg: MessageInterface) => (
                                                <div
                                                key={msg.id}
                                                className={`group relative flex flex-col gap-1 p-3 px-4 rounded-2xl shadow-sm transition-all duration-300 ease-in-out 
                                                    w-fit max-w-[70%]
                                                    ${
                                                    msg.sender === "YOU"
                                                        ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white self-end ml-auto"
                                                        : "bg-gray-100 text-gray-900 self-start"
                                                    }`}
                                                >
                                                <p className="text-base leading-snug break-words">{msg.content}</p>

                                                <span
                                                    className={`text-xs mt-1 self-end opacity-70 group-hover:opacity-100 transition-opacity ${
                                                    msg.sender === "YOU" ? "text-blue-100" : "text-gray-500"
                                                    }`}
                                                >
                                                    {new Date(msg.date).toLocaleTimeString([], {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    hour12: false,
                                                    })}
                                                </span>
                                                </div>
                                            ))
                                        )
                                    }
                                    <div ref={endOfMessagesRef} />
                                </div>
                            )
                        }

                        {friend.isfriend ?
                            <div className="flex flex-col md:flex-row items-center gap-2">
                                <Textarea
                                    value={input}
                                    onChange={handleInputChange}
                                    placeholder="Type your message here..."
                                    className="flex-1 max-h-60"
                                />
                                <div className="flex gap-2">
                                    <Button className="cursor-pointer w-28 md:w-18" onClick={sendMessage}><Send className="w-6 h-6 text-white cursor-pointer" /></Button>
                                    <Button className="cursor-pointer w-28 md:w-18" onClick={() => setremoteUser(friend)}><Phone className="w-6 h-6 text-white cursor-pointer" /></Button>
                                </div>
                            </div>
                            :
                            <div className="p-4 text-center text-gray-600">
                                You’re not allowed to chat with "{friend.firstname} {friend.lastname}", You are not Matched
                            </div>
                        }
                    </>
                )
                :
                (
                    <div className="flex flex-col items-center justify-center h-full text-center p-6">
                        <div className="flex items-center justify-center w-20 h-20 rounded-full border text-black shadow-lg mb-4">
                            <MessageCircle className="h-10 w-10" />
                        </div>
                        <h2 className="text-lg font-semibold text-gray-700">No Conversation Selected</h2>
                        <p className="text-gray-500 mt-2 max-w-xs">
                            Select a friend from the list to start chatting.
                        </p>
                    </div>
                )
            }
        </div>
    )
}

export default function ChatBox() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [friendId, setFriendId] = useState<number | null>(null);

    const context = useContext(GlobalContext);
    if (!context) throw new Error("ChatBox must be used within GlobalProvider");

    const { newMessageNotification, setAllMessagesCount, this_user, socket } = context;

    const [loading, setLoading] = useState(true)
    const [friends, setFriends] = useState<FriendInterface[]>([]);
    const [selectedFriend, setSelectedFriend] = useState<FriendInterface | null>(null);

    useEffect(() => {
        const idParam = searchParams.get("friendId");
        setFriendId(idParam ? Number(idParam) : null);
        if (idParam) {
            setSelectedFriend(null); // Reset selected friend to trigger useEffect
        }
    }, [searchParams]);

    useEffect(() => {
        if (friendId){
            // console.log("friendId changed:", friendId);
            console.log("-----------------------------------------");
            console.log("friends list::::", friends);
            const friend = friends.find(f => f.id === friendId);
            console.log("found friend::::", friend);
            //check if friend exist on chat list
            console.log("-----------------------------------------");
            if (friend)
                switchuser(friend);
            else
            {
                if (!loading)
                {
                    const token = localStorage.getItem("token");

                    fetch(`/api/users/${friendId}`, {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        }
                    }).
                    then((res) => {
                        if (!res.ok) {
                            throw new Error("Failed to fetch user");
                        }

                        return res.json();
                    }).
                    then((data) => {
                        console.log("Fetched user data:::::::::::::::::::::", data);
                        const selecteduser = {...data, messagesCount: 0};

                        setSelectedFriend(selecteduser);
                        // add user to friends
                        if (!friends.find(f => f.id === selecteduser.id))
                            // setFriends((prev) => [selecteduser, ...prev]);
                        setFriends((prev) => {
                            if (prev.some(f => f.id === selecteduser.id)) return prev;
                            return [selecteduser, ...prev];
                          });
                    }).catch (error => {
                        console.error("Error fetching user:", error);
                    });
                }
            }
        }
    }, [friends, friendId]);

    useEffect(() => {
        if (!socket) return;
    
        socket.on("friend-connected", ({ user_id } : {user_id : number}) => {
            setFriends((prevFriends) =>
                prevFriends.map((friend) =>
                    friend.id === user_id
                        ? { ...friend, is_active: true }
                        : friend
                )
            );
        });

        socket.on("friend-disconnected", ({ user_id } : {user_id: number}) => {
            setFriends((prevFriends) =>
                prevFriends.map((friend) =>
                    friend.id === user_id
                        ? { ...friend, is_active: false }
                        : friend
                )
            );
        });
    }, [socket]);

    useEffect(() => {
        const token = localStorage.getItem("token");
    
        fetch(`/api/chat/chatlist`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
        })
        .then((res) => {
            if (!res.ok) throw new Error("Failed to fetch messages")
            return res.json()
        })
        .then((data) => {
            setFriends(data);
            console.log("Fetched chat list data:::::::::::::::::::::", data);
            const AllMessagesCount = data.filter(
                (item:FriendInterface) => item.messagesCount > 0
            ).length;
            setAllMessagesCount(AllMessagesCount);
            setLoading(false);
        })
        .catch((err) => {
            console.error("Error fetching messages:", err)
            setLoading(false)
        })
    }, [])

    useEffect(() => {
        if (newMessageNotification) {

            // setFriends((prev) => {
            //     // Find the friend to move
            //     const updated = prev.map((friend) =>
            //         friend.id === newMessageNotification.userId
            //         ? { ...friend, messagesCount: friend.messagesCount + 1 }
            //         : friend
            //     );

            //     // Move that friend to the start of the list
            //     console.log("prev friends:", prev);
            //     console.log("updated friends:", updated);
            //     const target = updated.find(f => f.id === newMessageNotification.userId);
            //     const others = updated.filter(f => f.id !== newMessageNotification.userId);

            //     return target ? 
            //         [target, ...others] : 
            //         [{
            //             id: newMessageNotification.userId,
            //             username: newMessageNotification.username,
            //             firstname: newMessageNotification.firstname,
            //             lastname: newMessageNotification.lastname,
            //             icon: newMessageNotification.icon,
            //             messagesCount: 1,
            //             peerjsid: "",
            //             is_active: true
            //         }, ...others];
            // });
            
            setFriends((prev) => {
                const exists = prev.find(f => f.id === newMessageNotification.userId);
              
                if (exists) {
                  const updated = prev.map(friend =>
                    friend.id === newMessageNotification.userId
                      ? { ...friend, messagesCount: friend.messagesCount + 1 }
                      : friend
                  );
              
                  const target = updated.find(f => f.id === newMessageNotification.userId);
                  const others = updated.filter(f => f.id !== newMessageNotification.userId);
              
                  return target ? [target, ...others] : updated;
                }
              
                return [
                  {
                    id: newMessageNotification.userId,
                    username: newMessageNotification.username,
                    firstname: newMessageNotification.firstname,
                    lastname: newMessageNotification.lastname,
                    icon: newMessageNotification.icon,
                    messagesCount: 1,
                    peerjsid: "",
                    isactive: true
                  },
                  ...prev
                ];
              });
        }
    }, [newMessageNotification]);

    const switchuser = (friend: FriendInterface | null) => {
        if (friend){
            if (friend.messagesCount > 0){
                setAllMessagesCount((prev) => prev - 1);
                friend.messagesCount = 0;
            }
            setSelectedFriend(friend);
            router.push(`/chat?friendId=${friend.id}`);
        }
    }

    return (
        <div className="h-full w-full flex border rounded-lg p-3 gap-4">
            <div className="hidden md:flex flex-col w-80 h-full overflow-y-auto border rounded-lg p-2 bg-white">
                {/* Title */}
                <div className="text-center mb-4 px-3 py-2 bg-gray-50 border font-semibold text-sm rounded-md">
                    Friends
                </div>
                {loading ? (
                    [...Array(3)].map((_, i) => (
                        <div key={i} className="flex items-center space-x-4 mb-2">
                            <Skeleton className="h-8 w-8 rounded-full" />
                            <div className="space-y-2 w-full">
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        </div>
                    ))
                    )
                    :
                    (
                        friends.length > 0 ?
                            friends.map((friend: FriendInterface) => (
                                <div
                                    onClick={() => switchuser(friend)}
                                    key={friend.id}
                                    className={`flex items-center gap-3 p-2 ${selectedFriend?.id === friend.id && 'rounded-lg bg-gray-200'} hover:bg-gray-100 cursor-pointer`}
                                >
                                    <div className="relative">
                                        <Avatar className="h-8 w-8">

                                            {/* <AvatarImage src={friend.icon} alt={friend.username} /> */}
                                            <AvatarImage
                                                src={friend.icon}
                                                alt={friend.username}
                                                />
                                            <AvatarFallback>
                                                {friend.username?.[0]?.toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        {friend.is_active && (
                                            <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full border-2 border-background bg-green-500" />
                                        )}
                                    </div>

                                    <span className="text-sm font-medium">{friend.firstname} {friend.lastname}</span>
                                    {friend.messagesCount > 0 && (
                                        <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                                            {friend.messagesCount}
                                        </span>
                                    )}
                                </div>
                            ))
                            :
                            <div className="flex flex-col items-center justify-center h-full text-center p-6 text-gray-600">
                                {/* <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                                    <Users className="h-8 w-8 text-gray-400" />
                                </div> */}
                                <h2 className="text-lg font-semibold">No Conversations Found</h2>
                                <p className="text-sm text-gray-500 mt-2 max-w-xs">
                                    You don’t have any Conversations in your chat list yet. Invite a friend to start chatting.
                                </p>
                            </div>                            
                    )
                }
            </div>

            <ChatArea friends={friends} setFriends={setFriends} friend={selectedFriend}/>
        </div>
    )
}