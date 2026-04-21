"use client";

import React, { useRef } from "react"
import { Slider } from "@/components/ui/slider"

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMapEvents,
} from "react-leaflet";

import L, { LatLngExpression } from "leaflet"
import "leaflet/dist/leaflet.css"
import { Label } from "@/components/ui/label"

// Custom marker icon (optional)
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

interface LocationGapMapProps {
    position?: LatLngExpression
    defaultRadius?: number
    setPosition: React.Dispatch<React.SetStateAction<LatLngExpression>>;
    radius: number,
    setRadius: React.Dispatch<React.SetStateAction<number>>;
    maxRadius?: number
}

export default function LocationGapMap({
    position,
    setPosition,
    radius,
    setRadius,
    maxRadius = 500000,
}: LocationGapMapProps) {
    const mapRef = useRef<L.Map | null>(null)

    // useEffect(() => {
    //     // simple formula: larger radius → smaller zoom
    //     let newZoom;
    //     if (radius < 200) newZoom = 6;
    //     else if (radius < 500) newZoom = 5;
    //     else if (radius < 1000) newZoom = 4;
    //     else if (radius < 2000) newZoom = 3;
    //     else if (radius < 500000) newZoom = 5;
    //     else newZoom = 6;

    //     console.log("new zoom : ", newZoom);
    //     setZoom(newZoom);
    // }, [radius]);

    // const map = useMap();

    // useEffect(() => {
    //     map.setView(position, map.getZoom(), { animate: true })
    //     }, [radius, position, map])

    // Custom component to handle user map interactions
    function LocationEvents() {
        useMapEvents({
        click(e:any) {
            setPosition([e.latlng.lat, e.latlng.lng]); // move marker to clicked position
        },
        zoomend(e:any) {
            // optional: zoom behavior
        },
        })
        return null
    }
    // Handle scroll or pinch to resize the circle
    // const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    //     e.preventDefault()
    //     setRadius((prev) => Math.max(100, prev + (e.deltaY > 0 ? -50 : 50)))
    // }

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
            // onWheel={handleWheel}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="flex flex-col justify-center items-center"
        >
            <div className="w-full flex flex-col gap-2">
                <div className="flex gap-4">
                    <Label htmlFor="radius-slider" className="text-sm font-medium">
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
                scrollWheelZoom={false}
                style={{ height: "400px", width: "100%", borderRadius: "12px" }}
                whenCreated={(mapInstance) => (mapRef.current = mapInstance)}
            >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={position} icon={icon}>
                <Popup>
                <div className="text-sm">
                    <strong>Center:</strong> {position.toString()} <br />
                    <strong>Radius:</strong> {radius} m
                </div>
                </Popup>
            </Marker>
            <Circle center={position} radius={radius} pathOptions={{ color: "blue", fillOpacity: 0.15 }} />
            <LocationEvents />
            </MapContainer>
        </div>
    )
}