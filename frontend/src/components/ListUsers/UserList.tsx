'use client';

import React, {useState, useEffect} from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, MessageCircle } from "lucide-react";

import { MapPin } from "lucide-react";
import { Music, Gamepad2, Plane, Film } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function LikeOrChatButtonComponent({ id, isfriend }: { id: number; isfriend: boolean }){
    return (
        <CardContent className="flex justify-center w-full">
            {isfriend ? (
            <Link href={`/chat?friendId=${id}`} className="w-full">
                <Button className="cursor-pointer w-full flex gap-2 items-center justify-center">
                    <MessageCircle className="w-4 h-4" />
                    Chat
                </Button>
            </Link>
            ) : (
            <Button
                variant="secondary"
                className="cursor-pointer w-full flex gap-2 items-center justify-center"
                onClick={() => console.log(`Liked ${id}`)}
            >
                <Heart className="w-4 h-4 text-rose-500" />
                Like
            </Button>
            )}
        </CardContent>
    )
}

export interface userInterface{
    id: number
    username: string
    icon: string
    age: number
    location: {
            lat: number
            lng: number
            distance: number
        }
    matchInteresetTags: string[]
    isfriend: boolean
}

export default function UserList({ users }: {users: userInterface[]}) {
    const [FilteredUsers, setFilteredUsers] = useState<userInterface[]>();
    const [order, setOrder] = useState("asc");
    const [sorted_by, setSorted_by] = useState("age_gap");

    const filter = (users: userInterface[]) => {
        if (sorted_by === "age_gap"){
            return ([...users].sort((a, b) => a.age - b.age));
        }
        else if (sorted_by === "location"){
            return ([...users].sort((a, b) => a.location.distance - b.location.distance));
        }
        else if (sorted_by === "intereset_tags"){
            return ([...users].sort((a, b) => a.matchInteresetTags.length - b.matchInteresetTags.length))
        }
        else
            return users;
    }

    const interests = [
        { name: "Music", icon: <Music className="w-4 h-4" /> },
        { name: "Gaming", icon: <Gamepad2 className="w-4 h-4" /> },
        { name: "Travel", icon: <Plane className="w-4 h-4" /> },
        { name: "Movies", icon: <Film className="w-4 h-4" /> },
    ];

    useEffect(() => {
        const ascFilteredUsers: userInterface[] = filter(users);

        if (order === "asc")
            setFilteredUsers(ascFilteredUsers);
        else
            setFilteredUsers(ascFilteredUsers?.reverse());
    }, [order, sorted_by])

    return (
        <div className="relative flex flex-col">
            <div className="py-8 flex flex-col md:flex-row items-center justify-between">
                <h1 className="text-lg">Choose a filter type or order to filter users.</h1>
                <div className="flex gap-2">
                    <Select value={order} onValueChange={setOrder}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select Order" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                            <SelectLabel>Fruits</SelectLabel>
                            <SelectItem value="asc">Ascending</SelectItem>
                            <SelectItem value="desc">Descending</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                    <Select value={sorted_by} onValueChange={setSorted_by}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                            <SelectLabel>Fruits</SelectLabel>
                            <SelectItem value="age_gap">Age Gap</SelectItem>
                            <SelectItem value="location">Location</SelectItem>
                            <SelectItem value="fame_rating">Fame Rating</SelectItem>
                            <SelectItem value="intereset_tags">Intereset Tags</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {FilteredUsers?.map((user) => (
                <Link
                    onClick={() => {}}
                    key={user.id}
                    href={`/profile/${user.id}`}
                    className="w-full"
                >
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
                                <h2 className="text-slate-300 font-semibold text-sm">{user.age} years old</h2>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5" />
                            <h2 className="font-semibold text-lg">Ben Guerir, City</h2>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {interests.map((interest) => (
                                <span
                                key={interest.name}
                                className="text-gray-700 text-sm font-medium"
                                >
                                {interest.icon}
                                </span>
                            ))}
                        </div>
                    </Card>
                </Link>
            ))}
            </div>
        </div>
    );
}
