"use client";

import React, { useEffect, useRef, useState, useContext } from "react"
import { Slider } from "@/components/ui/slider"
import { GlobalContext } from "@/app/index";
import Link from "next/link";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMapEvents,
} from "react-leaflet";
import Image from "next/image";

import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { Label } from "@/components/ui/label"

// Custom marker icon (optional)
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

export default function InteractiveMap() {
    const context = useContext(GlobalContext);
        if (!context) throw new Error("NotificationDisplay must be used within NotificationProvider");

    const [FoundedUsers, setFoundedUsers] = useState([]);
    const position = [33.5899, -7.6039];
    const [radius, setRadius] = useState(50000);
    const maxRadius = 500000

    const mapRef = useRef<L.Map | null>(null)

    const fetchUsers = async () =>{
        const params = new URLSearchParams()

        params.append("lat", String(position[0]));
        params.append("lng", String(position[1]));
        params.append("radius", String(radius));

        try {
            const token = localStorage.getItem("token");

            const res = await fetch(`/api/research/?${params.toString()}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
            })

            if (!res.ok) throw new Error("Failed to fetch search results")

            const data = await res.json();
            setFoundedUsers(data);
            console.log("Founded Users:", data)
        } catch (err) {
            console.error(err)
        }
    }

    useEffect(() => {
        fetchUsers();
    }, [radius]);

    // Custom component to handle user map interactions
    function LocationEvents() {
        useMapEvents({
        zoomend(e:any) {
            // optional: zoom behavior
        },
        })
        return null
    }
    // Handle scroll or pinch to resize the circle
    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        e.preventDefault()
        setRadius((prev) => Math.max(100, prev + (e.deltaY > 0 ? -50 : 50)))
    }

    // Touch-based resizing (mobile)
    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
        const [touch1, touch2] = e.touches
        const dist = Math.hypot(
        touch1.pageX - touch2.pageX,
        touch1.pageY - touch2.pageY
        )
        if (!mapRef.current?._lastTouchDist)
        mapRef.current!._lastTouchDist = dist
        else {
        const delta = dist - mapRef.current._lastTouchDist
        setRadius((prev) => Math.max(100, prev + delta))
        mapRef.current._lastTouchDist = dist
        }
    }
    }

    const handleTouchEnd = () => {
        if (mapRef.current) delete mapRef.current._lastTouchDist
    }

    return (
        <div
            onWheel={handleWheel}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="h-full w-full flex flex-col justify-center items-center"
        >
            <div className="w-full flex flex-col gap-2">
                <div className="flex flex-col gap-4">
                    <Label htmlFor="radius-slider" className="mx-auto text-xl font-bold">
                        {`Search radius (${radius > 1000 ? `${(radius / 1000).toFixed(1)} km` : `${radius} m`})`}
                    </Label>
                    <Slider
                        id="radius-slider"
                        min={100}
                        max={maxRadius}
                        step={50}
                        value={[radius]}
                        onValueChange={(val) => setRadius(val[0])}
                    />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                    <span>100 m</span>
                    <span>{maxRadius / 1000} km</span>
                </div>
            </div>
            <MapContainer
                center={position}
                zoom={10}
                // scrollWheelZoom={false}
                style={{ zIndex: 0,
                    position: "relative",
                    height: "100%",
                    width: "100%",
                    borderRadius: "12px"
                }}
                whenCreated={(mapInstance) => (mapRef.current = mapInstance)}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={position} icon={icon}>
                    <Popup>
                        <div className="bg-white p-4 rounded-2xl text-sm">
                            <strong>Cordinates :</strong> {position.toString()} <br />
                        </div>
                    </Popup>
                </Marker>

                {FoundedUsers.map((user) => {
                    const userIcon = L.icon({
                        iconUrl: user.icon,
                        iconSize: [40, 40],
                        iconAnchor: [20, 40],
                        popupAnchor: [0, -40],
                        className: "rounded-full shadow-md",
                    });

                    return (
                        <Marker key={user.id} position={[user.location.lat, user.location.lng]} icon={userIcon}>
                            <Popup className="p-0">
                                <div className="relative h-48 w-56 overflow-hidden rounded-lg">
                                    <Image
                                        src={user.icon}
                                        alt={user.username}
                                        fill
                                        loading="lazy"
                                        className="object-cover"
                                    />
                                    {/* Bottom overlay text */}
                                    <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent p-2 flex flex-col items-start gap-1">
                                    <h1 className="text-white text-lg font-semibold">
                                        {user.firstname} {user.lastname}
                                    </h1>
                                    <Link
                                        href={`/profile/${user.id}`}
                                        className="text-lg text-black bg-white rounded-md px-2 py-1"
                                    >
                                        View Profile
                                    </Link>
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    )
                })}

                <Circle center={position} radius={radius} pathOptions={{ color: "blue", fillOpacity: 0.15 }} />
                <LocationEvents />
            </MapContainer>
        </div>
    )
}