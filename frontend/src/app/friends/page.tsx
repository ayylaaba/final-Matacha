'use client';
import React from "react";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, Heart } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

function Loading() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(8)].map((_, index) => (
            <Card 
                key={index}
                className="flex flex-col items-center text-center gap-3 p-4 rounded-2xl shadow-md hover:shadow-xl transition-all"
                >
                    <div className="flex items-center gap-4">
                        <Skeleton className="w-20 h-20 rounded-full" />
                        <div className="flex flex-col items-start gap-2">
                            <Skeleton className="h-6 w-24" />
                            <Skeleton className="h-4 w-16" />
                        </div>
                    </div>

                    <Skeleton className="h-8 w-full rounded-lg" />
            </Card>
        ))}
    </div>
  );
}

function FriendsList({ selected, friends, setFriends }: { selected: string; friends: any[] }) {
    const [showUnlikeDialog, setShowUnlikeDialog] = useState(false);

    const confirmUnlike = async (id) => {
        try {
            await fetch("/api/profile/unlike", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ likedId: Number(id) }),
            });

            setShowUnlikeDialog(false);
            // Update the friends list after unliking
            setFriends((prevFriends) => prevFriends.filter((friend) => friend.id !== id));
        } catch (err) {
        console.log(err);
        }
    };

    const handleUnlike = () => {
        setShowUnlikeDialog(true)
    };

    const handleLike = async (id) => {
        try {
            await fetch("/api/profile/like", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ likedId: Number(id) }),
            });

            setFriends((prevFriends) =>
                prevFriends.map((friend) =>
                    friend.id === id ? { ...friend, isfriend: true } : friend
                )
            );
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className="relative flex flex-col">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {friends.map((user) => (
                <Card
                    key={user.id}
                    className="flex flex-col items-center text-center gap-3 p-4 rounded-2xl shadow-md hover:shadow-xl transition-all"
                >
                    <div className="flex items-center gap-4">
                        <div className="relative w-20 h-20 mb-2">
                            <Image
                                src={user.icon}
                                alt={user.username}
                                fill
                                sizes="80px" // 👈 add this line (w-20 = 5rem = 80px)
                                loading="lazy"
                                className="object-cover rounded-full"
                            />
                        </div>

                        <div className="flex flex-col items-start gap-2">
                            <h2 className="font-semibold text-lg">{user.username}</h2>
                            {/* <h2 className="text-slate-300 font-semibold text-sm">{user.age} years old</h2> */}
                        </div>
                    </div>
                    {/* <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5" />
                        <h2 className="font-semibold text-lg">{user.location.city}, {user.location.country}</h2>
                    </div> */}

                    {user.isfriend ?
                        (
                            <Link href={`/chat?friendId=${user.id}`} className="w-full">
                                <Button className="border hover:text-black hover:bg-white cursor-pointer w-full flex gap-2 items-center justify-center">
                                    <MessageCircle className="w-4 h-4" />
                                    Chat
                                </Button>
                            </Link>
                        )
                        :
                        (
                            selected === 'liked-by-you' ?
                                <Button onClick={handleUnlike} className="bg-white border text-black hover:bg-black hover:text-white cursor-pointer w-full flex gap-2 items-center justify-center">
                                    <Heart className="w-4 h-4 text-rose-500" />
                                    Unlike
                                </Button>
                            :
                                <Button onClick={() => handleLike(user.id)} className="cursor-pointer border hover:text-black hover:bg-white w-full flex gap-2 items-center justify-center">
                                    <Heart className="w-4 h-4 text-rose-500" />
                                    Like
                                </Button>
                        )
                    }



                    <AlertDialog open={showUnlikeDialog} onOpenChange={setShowUnlikeDialog}>
                        <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2">
                            <Heart className="w-5 h-5 text-rose-600" />
                            {user.isfriend ? "Disconnect" : "Unlike"}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                            {user.isfriend
                                ? "You will no longer be connected with this user and won't be able to chat with them."
                                : "You will remove your like from this user's profile."}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => confirmUnlike(user.id)} className="bg-rose-600 hover:bg-rose-700">
                            {user.isfriend ? "Disconnect" : "Unlike"}
                        </AlertDialogAction>
                        </AlertDialogContent>
                    </AlertDialog>
                </Card>
            ))}
            </div>
        </div>
    );
}

export default function FriendsPage() {
    const [friends, setFriends] = useState([]);
    const [selected, setSelected] = useState('liked-you');
    const [loading, setLoading] = useState(true);

    async function fetchFriends() {
        try {
            console.log('Fetching friends...');
            setLoading(true);
            const token = localStorage.getItem('token');
            const url = selected === 'liked-by-you' ? '/api/users/likedusers' : '/api/users/likerusers';
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    "Authorization": `Bearer ${token}`
                },
            });

            if (response.ok) {
                const data = await response.json();
                console.log('Friends:', data);
                setFriends(data);
                setLoading(false);
            } else {
                console.error('Failed to fetch friends:', response.statusText);
            }
        } catch (error) {
            console.error('Error fetching friends:', error);
        }
    }

    useEffect(() => {
        fetchFriends();
    }, [selected]);

    return (
        <div className="w-full flex flex-col gap-6">
            <div className="w-full grid grid-cols-2 mb-4">
                <Button variant="ghost" onClick={() => setSelected('liked-by-you')} className={`rounded-none w-full cursor-pointer p-0 ${selected === 'liked-by-you' ? 'border-b-2 border-black' : ''}`}>
                    LIKED BY YOU
                </Button>
                <Button variant="ghost" onClick={() => setSelected('liked-you')} className={`rounded-none w-full cursor-pointer p-0 ${selected === 'liked-you' ? 'border-b-2 border-black' : ''}`}>
                    LIKED YOU
                </Button>
            </div>
            {
                loading ?
                (<Loading />)
                :
                (
                    friends.length === 0 ?
                    (
                        <div className="w-full h-full flex flex-col items-center justify-center">
                            <h2 className="text-2xl font-semibold mb-4">No friends found</h2>
                            {selected === 'liked-by-you' ?
                                <p className="text-center text-slate-500">You have not liked any users yet. Explore profiles and start liking to find new connections!</p>
                                :
                                <p className="text-center text-slate-500">No users have liked you yet. Keep engaging with the community to increase your chances of being noticed!</p>
                            }
                        </div>
                    )
                    : (
                        <FriendsList selected={selected} friends={friends} setFriends={setFriends} />
                    )
                )
            }
        </div>
    );
}
