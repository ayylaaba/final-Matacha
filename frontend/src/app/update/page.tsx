"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Upload, Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { SelectGroup } from "@radix-ui/react-select"
import { useEffect } from "react"

export default function EditProfilePage() {
  const router = useRouter()

  const [formData, setFormData] = useState({
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.johnson@example.com",
    age: "28",
    location: "New York, NY",
    gender: "female",
    preferences: "men",
    photos: [] as string[],
    biography:
      "Adventure seeker and coffee enthusiast. I believe in meaningful connections and authentic conversations. Looking for someone who can make me laugh and isn't afraid to be themselves.",
  })
  const [isEditMode, setIsEditMode] = useState(false);
  const [interests, setInterests] = useState(["#travel", "#photography", "#yoga", "#foodie"])
  const [newInterest, setNewInterest] = useState("")
  const [photos, setPhotos] = useState<string[]>(["/rose/rose1.jpg", "/rose/rose2.jpg", "/rose/rose3.jpg"])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCancel, setIsCancel] = useState(false)

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const fetchProfile = async () => {
      const res = await fetch(`/api/profile/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setFormData(data);
        setIsEditMode(true);
      }
    };
    fetchProfile();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addInterest = () => {
    if (newInterest.trim() && interests.length < 10) {
      const formattedInterest = newInterest.startsWith("#") ? newInterest : `#${newInterest}`
      setInterests([...interests, formattedInterest])
      setNewInterest("")
    }
  }

  const removeInterest = (index: number) => {
    console.log("Removing interest at index:", index)
    setInterests(interests.filter((_, i) => i !== index))
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0 && photos.length < 5) {
      const file = files[0]
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotos([...photos, reader.result as string])
      }
      reader.readAsDataURL(file)
    }
  }

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const userId = localStorage.getItem("userId");
    const method = isEditMode ? "PUT" : "POST";
    const url = isEditMode
      ? `/api/profile/update/${userId}`
      : `/api/profile/postProfile`;
  
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...formData, interests, photos }),
    });
  
    if (response.ok) router.push(`/profile/${userId}`);
    setIsSubmitting(false);
  };

  const handleCancel = () => {
    setIsCancel(true)
    router.push("/profile")
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-rose-200 gap-5 py-10">

      {/* Title */}
      <div className="w-full flex items-center justify-around pt-10">
        <h1 className="text-2xl font-semibold">Edit Profile</h1>
        <Button className="bg-rose-500 border border-rose-400 hover:bg-rose-200 text-black">
          Cancel
        </Button>
      </div>

      {/* Basic Info */}
      <div className="flex flex-col bg-white rounded-md border border-rose-400 p-10 mx-10 w-[52rem] shadow-md">
        <h2 className="text-xl mb-4 font-medium">Basic Information</h2>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            {/* First Name */}
            <div className="flex flex-col pb-2 gap-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                type="text"
                value={formData.firstName}
                onChange={(e) => handleInputChange("firstName", e.target.value)}
                className="px-3 py-5 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
              />
            </div>

            {/* Last Name */}
            <div className="flex flex-col pb-2 gap-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                type="text"
                value={formData.lastName}
                onChange={(e) => handleInputChange("lastName", e.target.value)}
                className="px-3 py-5 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col w-full col-span-2 pb-2 gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="px-3 py-5 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
              />
            </div>

            {/* Age */}
            <div className="flex flex-col pb-2 gap-2">
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                onChange={(e) => handleInputChange("age", e.target.value)}
                className="px-3 py-5 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
              />
            </div>

            {/* Location */}
            <div className="flex flex-col pb-2 gap-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                className="px-3 py-5 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
              />
            </div>
          </div>
        </form>
      </div>

      {/* Gender & Preferences */}
      <div className="flex flex-col bg-white rounded-md border border-rose-400 p-10 mx-10 w-[52rem] shadow-md">
        <h2 className="text-xl mb-4 font-medium">Gender & Preferences</h2>
        <div className="flex flex-row gap-10">
          <div>
            <label className="block text-sm font-medium mb-2">Select your gender</label>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Choose gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Gender options</SelectLabel>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="non-binary">Non-binary</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Looking for</label>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Choose gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Gender options</SelectLabel>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="non-binary">Non-binary</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Biography */}
      <div className="flex flex-col bg-white rounded-md border border-rose-400 p-10 mx-10 w-[52rem] shadow-md">
        <h2 className="text-xl mb-4 font-medium">Biography</h2>
        <Textarea
          value={formData.biography}
          onChange={(e) => handleInputChange("biography", e.target.value)}
          className="h-32 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
        />
        <p className="text-sm text-gray-600 mt-2">{formData.biography.length}/500 characters</p>
      </div>

      {/* Interests */}
      <div className="flex flex-col bg-white rounded-md border border-rose-400 p-10 mx-10 w-[52rem] shadow-md">
        <h2 className="text-xl mb-4 font-medium">Interests & Tags</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {interests.map((interest, index) => (
            <Badge key={index} className="px-3 py-1 bg-rose-200 text-rose-800 rounded-full flex items-center">
              {interest}
              <button
                type="button"
                onClick={() => removeInterest(index)}
                className="ml-2 cursor-pointer hover:text-rose-600"
              >
                <X size={12} />
              </button>
            </Badge>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Add new interest"
            value={newInterest}
            onChange={(e) => setNewInterest(e.target.value)}
            className="flex-grow border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
          />
          <Button
            type="button"
            onClick={addInterest}
            className="bg-rose-500 border border-rose-400 hover:bg-rose-200"
          >
            <Plus />
          </Button>
        </div>

        <p className="text-sm text-gray-400 mt-2">{interests.length}/10 interests added</p>
      </div>

      {/* Photos */}
      <div className="flex flex-col bg-white rounded-md border border-rose-400 p-10 mx-10 w-[52rem] shadow-md">
        <h2 className="text-xl mb-4 font-medium">Photos</h2>
        <div className="flex flex-wrap gap-4">
          {photos.map((photo, index) => (
            <div key={index} className="relative">
              <Image
                src={photo}
                alt={`Photo ${index + 1}`}
                width={100}
                height={100}
                className="w-24 h-24 object-cover rounded-md"
              />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute top-1 right-1 bg-white rounded-full p-1 hover:bg-gray-100"
              >
                <X size={12} />
              </button>
            </div>
          ))}

          {photos.length < 5 && (
            <label className="w-24 h-24 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-md cursor-pointer hover:border-rose-400">
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              <Upload className="text-gray-400" />
            </label>
          )}
        </div>
        <p className="text-sm text-gray-400 mt-2">{photos.length}/5 photos uploaded</p>
      </div>
      {/* Submit Button  && Cancel */}
      <div className="w-full flex ml-150 pb-10 gap-5">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="bg-rose-500 border border-rose-400 hover:bg-rose-200 text-black px-10"
        >
          {isSubmitting ? "Saved" : "Save Changes"}
        </Button>
        <Button
          onClick={handleCancel}
          disabled={isCancel}
          className="bg-rose-200 border border-rose-400 hover:bg-rose-500 text-black px-10"
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
