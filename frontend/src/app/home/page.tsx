// "use client";

// import React, { useEffect } from "react";
// import { userInterface } from "@/components/ListUsers/UserList"
// import { Button } from "@/components/ui/button"
// import Link from "next/link";
// import Image from "next/image";
// import { Card } from "@/components/ui/card";
// import { MapPin, Heart } from "lucide-react";


// export default function Home(){
//     const [suggestedUsers, setSuggestedUsers] = React.useState<userInterface[]>([]);

//     useEffect(() => {
//         async function fetchSuggestedUsers() {
//             try {
//                 const token = localStorage.getItem("token");
//                 const response = await fetch('/api/users/suggestedusers', {
//                     method: 'GET',
//                     headers: {
//                         'Content-Type': 'application/json',
//                         'Authorization': `Bearer ${token}`
//                     },
//                 });

//                 if (response.ok) {
//                     const data = await response.json();
//                     console.log('Suggested Users::::::::::::::', data);
//                     setSuggestedUsers(data);
//                 } else {
//                     console.error('Failed to fetch suggested users');
//                 }
//             } catch (error) {
//                 console.error('Error fetching suggested users:', error);
//             }
//         }

//         fetchSuggestedUsers();
//     }, []);

    
//     const handleLike = async (id) => {
//         try {
//             await fetch("/api/profile/like", {
//                 method: "POST",
//                 credentials: "include",
//                 headers: { "Content-Type": "application/json" },
//                 body: JSON.stringify({ likedId: Number(id) }),
//             });

//             setSuggestedUsers((prevFriends) =>
//                 prevFriends.filter((user) => user.id !== id)
//             );
//         } catch (error) {
//             console.log(error);
//         }
//     };

//     return(
//         <div className="h-full w-full overflow-y-scroll flex flex-col gap-8">
//             <h1 className="text-3xl">Suggested Users That Match Your Profile</h1>
//             {suggestedUsers.length === 0 ? (
//                 <div className="flex items-center justify-center h-full" ><p className="text-gray-500 font-bold text-xl">No suggested users found.</p></div>
//             ) : (
//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                     {suggestedUsers?.map((user) => (
//                         <Card
//                             key={user.id}
//                             className="flex flex-col items-center text-center gap-3 p-4 rounded-2xl shadow-md hover:shadow-xl transition-all"
//                         >
//                             <Link href={`/profile/${user.id}`} className="flex items-center gap-4">
//                                 <div className="relative w-20 h-20 mb-2">
//                                     <Image
//                                         src={user.icon}
//                                         alt={user.username}
//                                         fill
//                                         sizes="80px" // 👈 add this line (w-20 = 5rem = 80px)
//                                         loading="lazy"
//                                         className="object-cover rounded-full"
//                                     />
//                                 </div>

//                                 <div className="flex flex-col items-start gap-2">
//                                     <h2 className="font-semibold text-lg">{user.username}</h2>
//                                     <h2 className="text-slate-300 font-semibold text-sm">{user.age} years old</h2>
//                                 </div>
//                             </Link>
//                             <div className="flex items-center gap-2">
//                                 <MapPin className="w-5 h-5" />
//                                 <h2 className="font-semibold text-lg">{user.location.city}-{user.location.country}</h2>
//                             </div>

//                             <div className="flex flex-wrap gap-2">
//                                 {user.interests.map((interest) => (
//                                     <span
//                                         key={interest}
//                                         className="rounded-full border border-gray-300 px-2 py-1 text-gray-700 text-sm font-medium"
//                                     >
//                                         {interest}
//                                     </span>
//                                 ))}
//                             </div>

//                             <Button onClick={(e) => { e.stopPropagation(); handleLike(user.id); }} className="cursor-pointer border hover:text-black hover:bg-white w-full flex gap-2 items-center justify-center">
//                                 <Heart className="w-4 h-4 text-rose-500" />
//                                 Like
//                             </Button>
//                         </Card>
//                 ))}
//                 </div>
//             )}
//         </div>
//     )
// }


"use client";

import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { MapPin, Heart, User } from "lucide-react";

interface User {
    id: number;
    username: string;
    firstname: string;
    lastname: string;
    icon: string;
    age: number;
    location: string;
    tags: string[];
    is_active: boolean;
}

export default function Home() {
    const [users, setUsers] = React.useState<User[]>([]);
    const [loading, setLoading] = React.useState(true);

    useEffect(() => {
        async function fetchAllUsers() {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch('/api/users/all', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    console.log('All users:', data);
                    setUsers(data);
                } else {
                    console.error('Failed to fetch users');
                }
            } catch (error) {
                console.error('Error fetching users:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchAllUsers();
    }, []);

    const handleLike = async (id: number) => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch("/api/profile/like", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ likedId: Number(id) }),
            });

            if (response.ok) {
                // Remove the liked user from the list
                setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id));
            }
        } catch (error) {
            console.log(error);
        }
    };

    if (loading) {
        return (
            <div className="h-full w-full flex items-center justify-center">
                <p className="text-gray-500 font-bold text-xl">Loading users...</p>
            </div>
        );
    }

    return (
        <div className="h-full w-full overflow-y-scroll flex flex-col gap-8 p-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">All Users</h1>
                <p className="text-gray-500">Total: {users.length} users</p>
            </div>

            {users.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                    <p className="text-gray-500 font-bold text-xl">No users found.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {users.map((user) => (
                        <Card
                            key={user.id}
                            className="flex flex-col items-center text-center gap-3 p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300"
                        >
                            <Link href={`/profile/${user.id}`} className="w-full">
                                <div className="flex flex-col items-center">
                                    <div className="relative w-24 h-24 mb-3 rounded-full overflow-hidden bg-gray-200">
                                        {user.icon ? (
                                            <Image
                                                src={user.icon || '/default-avatar.png'}
                                                alt={user.username}
                                                fill
                                                sizes="96px"
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <User className="w-12 h-12 text-gray-400" />
                                            </div>
                                        )}
                                    </div>
                                    <h2 className="font-semibold text-xl">{user.firstname} {user.lastname}</h2>
                                    <p className="text-gray-500 text-sm">@{user.username}</p>
                                    {user.age && (
                                        <p className="text-gray-600 text-sm mt-1">{user.age} years old</p>
                                    )}
                                </div>
                            </Link>

                            {user.location && user.location !== 'Unknown location' && (
                                <div className="flex items-center gap-2 text-gray-600">
                                    <MapPin className="w-4 h-4" />
                                    <span className="text-sm">{user.location}</span>
                                </div>
                            )}

                            {user.tags && user.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 justify-center mt-2">
                                    {user.tags.slice(0, 3).map((tag, index) => (
                                        <span
                                            key={index}
                                            className="rounded-full bg-gray-100 px-3 py-1 text-gray-700 text-xs font-medium"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                    {user.tags.length > 3 && (
                                        <span className="text-xs text-gray-500">+{user.tags.length - 3}</span>
                                    )}
                                </div>
                            )}

                            <div className="flex items-center gap-2 mt-2">
                                <div className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                                <span className="text-xs text-gray-500">
                                    {user.is_active ? 'Online' : 'Offline'}
                                </span>
                            </div>

                            <Button 
                                onClick={(e) => { e.stopPropagation(); handleLike(user.id); }} 
                                className="cursor-pointer border hover:bg-red-50 hover:text-red-600 w-full flex gap-2 items-center justify-center bg-white text-gray-700 border-gray-300"
                            >
                                <Heart className="w-4 h-4 text-rose-500" />
                                Like Profile
                            </Button>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
