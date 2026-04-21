import React, { useState,useRef, useEffect, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import FilterForm from "@/components/Search/FilterForm"
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import Image from "next/image";
import {MapPin, Heart, MessageCircle, Star, Search, X, SlidersHorizontal, ArrowLeft, Music, Gamepad2, Plane, Film } from "lucide-react";
// import React, { useState, useEffect, useRef, FormEvent } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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
    famerating: number
}

function UserList({ users, setIsOpen }: {users: userInterface[], setIsOpen: (isOpen: boolean) => void}) {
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
        else if (sorted_by === "fame_rating"){
            return ([...users].sort((a, b) => a.famerating - b.famerating))
        }
        else
            return users;
    }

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
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {FilteredUsers?.map((user) => (
                <Link
                    onClick={() => {setIsOpen(false);}}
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

                            <div className="flex flex-col items-start gap-1">
                                <h2 className="font-semibold text-lg">{user.username}</h2>
                                <h2 className="text-slate-300 font-semibold text-sm">{user.age} years old</h2>
                                <div className="flex gap-2 items-center">
                                    <Star className={`w-4 h-4 text-black fill-black`} />
                                    <span className="text-sm font-medium">{user.famerating}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5" />
                            <h2 className="font-semibold text-lg">{user.location.city}, {user.location.country}</h2>
                        </div>

                        {/* <div className="flex gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                                key={i}
                                className={`w-4 h-4 ${
                                i < 3 ? "text-black fill-black" : "text-gray-300"
                                }`}
                            />
                            ))}
                        </div> */}

                        <div className="flex justify-center items-center flex-wrap gap-2">
                            {user.interests.map((interest) => (
                                <span
                                key={interest}
                                className="border border-gray-300 rounded-xl px-2 py-1 text-gray-700 text-sm font-medium"
                                >
                                    {interest}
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

function FilterComponent({ setIsOpen }: { setIsOpen: (isOpen: boolean) => void }){
    const [filteredUsers, setFilteredUsers] = useState<userInterface[]>([]);
    const [FilterFormIsOpen, setFilterFormIsOpen] = useState(true);

    const handleSubmit = (filteredUsers:userInterface[]) =>{
        console.log("handleSubmit");
        setFilterFormIsOpen(false);
        setFilteredUsers(filteredUsers);
    }

    return (
        <div className="px-4 fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
            {!FilterFormIsOpen && (
                <button
                    type="button"
                    className="absolute top-4 left-4 p-1 cursor-pointer rounded hover:bg-red-50"
                    onClick={() => setFilterFormIsOpen(true)}
                >
                    <ArrowLeft size={28} />
                </button>
            )}
            <button
                type="button"
                className="absolute top-4 right-4 p-1 cursor-pointer rounded hover:bg-red-50"
                onClick={() => setIsOpen(false)}
            >
                <X size={28} />
            </button>
            <div className="w-full md:w-3/4 bg-white dark:bg-neutral-900 p-6 rounded-2xl shadow-xl relative max-h-[80vh] overflow-y-auto">
                {FilterFormIsOpen ?
                    (
                        <FilterForm handleSubmit={handleSubmit} />
                    )
                    :
                    (
                        filteredUsers.length > 0
                        ?
                        (
                            <UserList users={filteredUsers} setIsOpen={setIsOpen} />
                        )
                        :
                        (
                            <div className="flex flex-col gap-2 items-center justify-center h-full text-center p-6 text-gray-600">
                                <h2 className="text-lg font-semibold">No Users Found</h2>
                                <p className="text-sm text-gray-500 mt-2 max-w-md">
                                    There are no users matching the filters you entered
                                    Please reset the fields and try again.
                                </p>
                                <Button className="cursor-pointer mt-4 flex items-center" onClick={() => setFilterFormIsOpen(true)}>
                                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                                    <span className="text-base font-semibold">Open filter</span>
                                </Button>
                            </div>
                        )
                    )
                }
            </div>
        </div>
    )
}

export default function SearchBar() {
    const [suggestions, setSuggestions] = useState([])
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<string[] | null>(null);

    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
        setLoading(true);
        
    } finally {
        setLoading(false);
    }
    };

    const fetchSeggestionSearch = async () => {
        try{
            const token = localStorage.getItem("token");

            const res = await fetch(`/api/users/finduser/${query}`, {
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
            console.log("suggestions data:", data);
            setSuggestions(data);
        }
        catch(e){
            console.log("hellow world");
        }
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setSuggestions([]);
            }
        };
    
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setSuggestions([]);
            }
        };
    
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEsc);
    
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, []);

    useEffect(() => {
        if (query === "")
            setSuggestions([]);
        else
            fetchSeggestionSearch();
    }, [query]);

    const handleChange = (e) => {
        setQuery(e.target.value)
    }

    const clear = () => {
        setQuery("");
        setResults(null);
    };

    function highlightMatch(text:string, query:string) {
    if (!query) return text; // no query, no highlight

    const regex = new RegExp(`(${query})`, "gi"); // match case-insensitive
    const parts = text.split(regex);

    return parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
        <span key={i} className="text-rose-500 font-semibold">
            {part}
        </span>
        ) : (
        part
        )
    );
    }

    return (
        // <div className="relative w-full max-w-xl mx-auto">
        <div ref={containerRef} className="relative w-full max-w-xl mx-auto">
            <form 
                onSubmit={handleSubmit}
                className="border border-slate-300 rounded-2xl flex gap-4 items-center p-2"
            >
                <div className="flex-1 relative">
                    <Input
                        id="shadcn-search"
                        value={query}
                        onChange={handleChange}
                        onFocus={() => {
                            if (query !== "") fetchSeggestionSearch();
                        }}
                        placeholder="Search for username, name, ..."
                        aria-label="Search"
                        className="pl-8 pr-10 shadow-none border-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none"
                    />
                    <Search className="absolute left-0 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100" size={16} />
                    {query && (
                        <button
                        type="button"
                        onClick={clear}
                        className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
                        aria-label="Clear search"
                        >
                        <X size={16} />
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-1">
                    {/* this is separeted button */}
                    <Button className="cursor-pointer h-10 rounded-xl" onClick={(e) =>{e.stopPropagation(); setIsOpen(!isOpen)}}>
                        <SlidersHorizontal size={16} />
                    </Button>
                </div>
            </form>

            {isOpen && (
                <FilterComponent setIsOpen={setIsOpen}/>
            )}
            {/* Results card */}
            {suggestions && suggestions.length > 0 && (
                <div className="w-full absolute">
                    <Card className="w-full relative top-2 z-50 shadow-lg overflow-hidden">
                    <CardContent >
                        {/* <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-semibold">Results</h4>
                        <Badge variant="secondary">{suggestions.length}</Badge>
                        </div> */}

                        <ul className="divide-y">
                        {suggestions.map((u, i) => (
                            <li key={u.id} className="py-2 hover:bg-slate-50 cursor-pointer">
                                <div className="flex items-center justify-between">
                                    <Link
                                        href={`/profile/${u.id}`}
                                        onClick={() => setQuery("")}
                                        className="flex-1 flex items-center gap-3"
                                    >
                                        <div className="relative">
                                            <Avatar className="h-12 w-12">
                                                <AvatarImage src={u.icon} alt={u.username} />
                                                <AvatarFallback>
                                                    {u.username?.[0]?.toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            {u.is_active && (
                                                <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full border-2 border-background bg-green-500" />
                                            )}
                                        </div>
                                        {/* <Avatar className="h-12 w-12">
                                            <AvatarImage src={u.icon} alt={u.username} />
                                        </Avatar> */}
                                        <div className="flex flex-col justify-center">
                                            <h1 className="text-md">
                                                {highlightMatch(u.firstname, query)} {highlightMatch(u.lastname, query)}
                                            </h1>
                                            <h1 className="text-sm text-slate-300">
                                                {highlightMatch(u.username, query)}
                                            </h1>
                                        </div>
                                    </Link>
                                    <div className="w-40">
                                        <CardContent className="flex justify-center w-full">
                                            {u.isfriend && (
                                            <Link
                                                href={`/chat?friendId=${u.id}`}
                                                className="w-full"
                                                onClick={() => setQuery("")}
                                            >
                                                <Button className="cursor-pointer w-full flex gap-2 items-center justify-center">
                                                    <MessageCircle className="w-4 h-4" />
                                                    Chat
                                                </Button>
                                            </Link>
                                            )
                                            }
                                        </CardContent>
                                    </div>
                                </div>
                            </li>
                        ))}
                        </ul>
                    </CardContent>
                    </Card>
                </div>
            )}

            {/* No results */}
            {query !== "" && suggestions.length === 0 && (
                <div className="w-full absolute">
                    <Card className="w-full relative top-2 px-4 z-50 shadow-lg overflow-hidden">
                        <p className="text-sm text-slate-500">No results found for "{query}"</p>
                    </Card>
                </div>
            )}
        </div>
    );
}