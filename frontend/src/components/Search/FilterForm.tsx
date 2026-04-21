'use client';

import * as z from "zod"
import { Button } from "@/components/ui/button"
import React, { useState, useEffect } from "react"
import L, { LatLngExpression } from "leaflet"
import { Checkbox } from "@/components/ui/checkbox"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import GapSlider from "../../components/Search/GapSlider"
import InterestTagSelector from "../../components/Search/InterestTagSelector"
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { userInterface } from "@/components/ListUsers/UserList"
import Loading from "@/components/Loading/Loading"
import dynamic from "next/dynamic";
import { Slider } from "@/components/ui/slider"
import { Star } from "lucide-react";

const LocationGapMap = dynamic(() => import("../../components/Search/LocationGapMap"), {
  ssr: false, // 👈 prevents server-side rendering
});

const formSchema = z.object({
    ageGap: z.tuple([z.number(), z.number()]),
    location: z.object({
    lat: z.number(),
    lng: z.number(),
    radius: z.number(),
    }),
    interestTags: z.array(z.number())
})

export const INTERESTS = [
    "football",
    "movies",
    "Sports",
    "Music",
    "Travel",
    "Movies",
    "Technology",
    "Art",
    "Cooking",
    "Gaming",
    "Books",
    "Science",
    "Photography",
]

export default function FilterForm({ handleSubmit }: { handleSubmit: (filteredUsers: userInterface[]) => void; }) {
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            ageGap: [21, 27],
            location: { lat: 35.7595, lng: -5.8339, radius: 500000 },
            interestTags : []
        },
    })
    const [fameRating, setFameRating] = useState<[number, number]>([0.5, 3.5]);
    const [range, setRange] = useState<[number, number]>([21, 27]);
    const [radius, setRadius] = useState(15000);
    const [position, setPosition] = useState<LatLngExpression | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const fetchuser = async () => {
        console.log("fetchMessages called");

        try {
            // const res = await fetch(`/api/users/${this_user_id}`);

            // if (!res.ok) {
            //     throw new Error("Failed to fetch messages");
            // }

            // const data = await res.json();

            setPosition([35.7595, -5.8339]);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching messages:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchuser();
    }, [])

    const min = 0;
    const max = 5;

    const [showAgeGap, setShowAgeGap] = useState(false);
    const [showFameRating, setShowFameRating] = useState(true);
    const [showLocationGap, setshowLocationGap] = useState(false);
    const [showIntersetTags, setshowIntersetTags] = useState(false);
    const handleRangeChange = (newRange: [number, number]) => {
        setRange(newRange)
        form.setValue("ageGap", newRange)
    }

    const handlefameRatingChange = (newRange: [number, number]) => {
        setFameRating(newRange)
        form.setValue("fameRating", newRange)
    }

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        console.log("Form Submitted:", values);
        const params = new URLSearchParams()

        if (showFameRating){
            params.append("minFameRating", String(fameRating[0]));
            params.append("maxFameRating", String(fameRating[1]));
        }
        
        if (showAgeGap){
            params.append("minAge", String(range[0]));
            params.append("maxAge", String(range[1]));
        }

        if (showLocationGap){
            const [lat, lng] = position as [number, number];

            params.append("lat", String(lat));
            params.append("lng", String(lng));
            params.append("radius", String(radius));
        }

        if (showIntersetTags && selectedTags.length > 0){
            params.append("interestTags", selectedTags.join(","));
        }

        try {
            const token = localStorage.getItem("token");
            console.log("params: ", params.toString());
            const res = await fetch(`/api/research/?${params.toString()}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
            })

            if (!res.ok) throw new Error("Failed to fetch search results")

            const data = await res.json();
            handleSubmit(data);
            console.log("Search results:", data)
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="z-50 flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center space-x-3">
                        <Checkbox
                            id="fameRatingChecker"
                            checked={showFameRating}
                            onCheckedChange={(checked:any) => setShowFameRating(!!checked)}
                        />
                        <label
                            htmlFor="fameRatingChecker"
                            className="text-sm font-medium leading-none cursor-pointer"
                        >
                            {showFameRating ? 'Remove' : 'Add' } Fame Rating
                        </label>
                    </div>

                    {/* Fame Rating Field */}
                    {showFameRating && (
                    <FormField
                        control={form.control}
                        name="fameRating"
                        render={() => (
                        <FormItem className="border rounded-2xl p-4">
                            <FormLabel className="font-black mb-2">Fame Rating</FormLabel>
                            <FormControl>
                                <Slider
                                    defaultValue={2}
                                    value={fameRating}
                                    onValueChange={setFameRating}
                                    min={0}
                                    max={5}
                                    step={1}
                                    className="w-full"
                                />
                                
                            {/* <GapSlider value={fameRating} onChange={handlefameRatingChange} /> */}
                            </FormControl>
                            <div className="w-full flex justify-between text-sm text-gray-500 mt-2 px-1">
                                <div className="flex gap-1">
                                    {Array.from({ length: max }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`w-4 h-4 ${
                                        i < fameRating[0] ? "text-black fill-black" : "text-gray-300"
                                        }`}
                                    />
                                    ))}
                                </div>
                                <div className="self-end flex gap-1">
                                    {Array.from({ length: max }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`w-4 h-4 ${
                                        i < fameRating[1] ? "text-black fill-black" : "text-gray-300"
                                        }`}
                                    />
                                    ))}
                                </div>
                            </div>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    )}
                </div>
                
                <div className="flex flex-col gap-2">
                    <div className="flex items-center space-x-3">
                        <Checkbox
                            id="ageGapChecker"
                            checked={showAgeGap}
                            onCheckedChange={(checked:any) => setShowAgeGap(!!checked)}
                        />
                        <label
                            htmlFor="ageGapChecker"
                            className="text-sm font-medium leading-none cursor-pointer"
                        >
                            {showAgeGap ? 'Remove' : 'Add' } Age Gap
                        </label>
                    </div>

                    {/* Age Gap Field */}
                    {showAgeGap && (
                    <FormField
                        control={form.control}
                        name="ageGap"
                        render={() => (
                        <FormItem className="border rounded-2xl p-4">
                            <FormLabel className="font-black">Age Gap</FormLabel>
                            <FormControl>
                            <GapSlider value={range} onChange={handleRangeChange} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    )}
                </div>

                {/* Location Gap Field */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center space-x-3">
                        <Checkbox
                            id="ageGapChecker"
                            checked={showLocationGap}
                            onCheckedChange={(checked:any) => setshowLocationGap(!!checked)}
                        />
                        <label
                            htmlFor="ageGapChecker"
                            className="text-sm font-medium leading-none cursor-pointer"
                        >
                            {showLocationGap ? 'Remove' : 'Add' } Location Gap
                        </label>
                    </div>

                    {showLocationGap && (
                    <FormField
                        control={form.control}
                        name="location"
                        render={() => (
                        <FormItem className="border rounded-2xl p-4">
                            <FormLabel className="font-black">Location Gap</FormLabel>
                            <FormControl>
                                {
                                    loading ? 
                                    (
                                        <Loading />
                                    )
                                    :
                                    (
                                        <LocationGapMap position={position} setPosition={setPosition} radius={radius} setRadius={setRadius} />
                                    )
                                }
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex items-center space-x-3">
                        <Checkbox
                            id="ageGapChecker"
                            checked={showIntersetTags}
                            onCheckedChange={(checked:any) => setshowIntersetTags(!!checked)}
                        />
                        <label
                            htmlFor="ageGapChecker"
                            className="text-sm font-medium leading-none cursor-pointer"
                        >
                            {showIntersetTags ? 'Remove' : 'Add' } Interesed Tags
                        </label>
                    </div>

                    {showIntersetTags && (
                    <FormField
                        control={form.control}
                        name="location"
                        render={() => (
                            <FormItem className="border rounded-2xl p-4">
                                <FormLabel className="font-black">Location Gap</FormLabel>
                                <FormControl>
                                <InterestTagSelector INTERESTS={INTERESTS} selectedTags={selectedTags} setSelectedTags={setSelectedTags} />
                                </FormControl>
                            </FormItem>
                            )}
                    />
                    )}
                </div>
                {(showIntersetTags || showAgeGap || showLocationGap || showFameRating) && (
                    <Button type="submit" className="cursor-pointer w-full text-center">
                        Search
                    </Button>
                )}
            </form>
        </Form>
    )
}