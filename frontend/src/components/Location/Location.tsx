"use client";

import { useEffect, useState } from "react";
import { HiLocationMarker } from "react-icons/hi";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L, { LatLngExpression } from "leaflet";

// Fix Leaflet default marker issue
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.7/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7/dist/images/marker-shadow.png",
    iconAnchor: [12, 41],
});

export interface Position {
    lat: number;
    lng: number;
    city: string;
    country: string;
    postalCode: number;
}

export default function Location({ position, setPosition }: { position: Position | null, setPosition: (pos: Position) => void }) {
    const [permittedPosition, setPermittedPosition] = useState<boolean>(false);

    useEffect(() => {
        fetch("https://ipinfo.io/json")
            .then(response => response.json())
            .then(addr => {
                console.log("addrrr:::::::::::", addr);
                const { city, country, postal } = addr;
                if (!addr.loc) return;
                const [lat, lng] = addr.loc.split(',').map((coord: string) => parseFloat(coord));
                setPosition({ lat, lng, city, country, postalCode: postal });
            });
    }, []);

    const getaddress = (lat: number, lng: number) => {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
        return fetch(url, { headers: { "User-Agent": "MyApp" } })
            .then(res => res.json())
            .then(data => ({
                city: data.address.city || data.address.town || data.address.village,
                country: data.address.country,
                postalCode: data.address.postcode,
            }));
    }

    const getLocation = () => {
        if ("geolocation" in navigator) {
            // navigator.geolocation.getCurrentPosition(
            //     (pos: GeolocationPosition) => {
            //         const lat = pos.coords.latitude;
            //         const lng = pos.coords.longitude;
            //         getaddress(lat, lng)
            //         .then(data => {
            //             setPosition({
            //                 lat,
            //                 lng,
            //                 city: data.city,
            //                 country: data.country,
            //                 postalCode: data.postalCode,
            //             });
            //             setPermittedPosition(true);
            //         })
            //         .catch(err => console.error(err));
            //     },
            //     (err: GeolocationPositionError) => {
            //         console.error("Geolocation error:", err);
            //     },
            //     { enableHighAccuracy: true, timeout: 15000 }
            // );

            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    try {
                        const lat = pos.coords.latitude;
                        const lng = pos.coords.longitude;

                        const data = await getaddress(lat, lng);

                        setPosition({
                            lat,
                            lng,
                            city: data.city,
                            country: data.country,
                            postalCode: data.postalCode,
                        });

                        setPermittedPosition(true);
                    } catch (e) {
                        console.error("Reverse geocoding failed:", e);
                    }
                },
                (err) => {
                    console.error("Geolocation error code:", err.code);
                    console.error("Message:", err.message);

                    setPermittedPosition(false);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0,
                }
            );
        }

        else {
            alert("Geolocation is not supported by your browser.");
        }
    };

    return (
        <div className="h-full w-full">
            {/* {showAlert && <Alert />} */}
            <button
                onClick={(e) => {
                    if (permittedPosition) {
                        setPermittedPosition(false);
                    }
                    else {
                        e.stopPropagation();
                        getLocation();
                    }
                }}
                className="cursor-pointer relative inline-flex items-center w-full py-2 overflow-hidden text-lg font-semibold text-white hover:text-black bg-black hover:bg-white rounded-xl group transition-all duration-300 shadow-lg hover:shadow-xl"
            >
                <span className="w-full flex items-center justify-center gap-2">
                    <HiLocationMarker /> {permittedPosition ? 'Stop Sharing My Location' : 'Share My Location'}
                </span>
            </button>

            {permittedPosition && (
                <div className="mt-4">
                    <MapContainer
                        scrollWheelZoom={false}
                        center={position as LatLngExpression}
                        zoom={15}
                        stop
                        style={{ height: "400px", width: "100%", zIndex: 0 }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={position as LatLngExpression} icon={icon}>
                            <Popup>You are here</Popup>
                        </Marker>
                    </MapContainer>
                </div>
            )}
        </div>
    );
}