"use client";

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
import { useParams } from "next/navigation";
import { fetchWithAuth } from "@/utils/fetchWithAuth";
import Location from "@/components/Location/Location"
import { Position } from "@/components/Location/Location";
import InterestTagSelector from "../../components/Search/InterestTagSelector"
import { INTERESTS } from "../../components/Search/FilterForm";

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

export default function EditProfilePage() {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const router = useRouter()
  const { id } = useParams();

  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    age: "",
    lat: 13.37,
    lng: 13.37,
    city: "",
    country: "",
    gender: "",
    preferences: "",
    photos: [] as string[],
    biography: "",
  })

  const [isEditMode, setIsEditMode] = useState(false);
  const [photos, setPhotos] = useState<string[]>(["/rose/rose1.jpg", "/rose/rose2.jpg", "/rose/rose3.jpg"])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCancel, setIsCancel] = useState(false)
  const [loading, setLoading] = useState(true)
  const [position, setPosition] = useState<Position | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [openError, setOpenError] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setLoading(false);
      return;
    }

    // const fetchProfile = async () => {
    //   try {
    //     setLoading(true);

    //     // First check if profile is completed
    //     const userRes = await fetchWithAuth(`/api/users/${userId}`);
    //     if (!userRes.ok) {
    //       setLoading(false);
    //       return;
    //     }

    //     const userData = await userRes.json();
    //     console.log("User data:", userData);

    //     // Check if profile is completed
    //     if (userData.isProfileComplete) {
    //       // Profile is completed - fetch the actual profile data
    //       const profileRes = await fetchWithAuth(`/api/profile/${userId}`);

    //       if (profileRes.ok) {
    //         const profileData = await profileRes.json();
    //         console.log("Profile data:", profileData);

    //         setFormData({
    //           firstname: profileData.firstname || "",
    //           lastname: profileData.lastname || "",
    //           email: profileData.email || "",
    //           age: profileData.age || "",
    //           lat: profileData.lat || 0,
    //           lng: profileData.lng || 0,
    //           city: profileData.city || "",
    //           country: profileData.country || "",
    //           gender: profileData.gender || "",
    //           preferences: profileData.preferences || "",
    //           photos: profileData.photos || [],
    //           biography: profileData.biography || "",
    //         });

    //         if (profileData.interests && Array.isArray(profileData.interests)) {
    //           setSelectedTags(profileData.interests);
    //         }

    //         setIsEditMode(true);
    //       }
    //     } else {
    //       // Profile not completed - use empty/default form
    //       setIsEditMode(false);
    //     }
    //   } catch (error) {
    //     console.error("Error fetching profile:", error);
    //   } finally {
    //     setLoading(false);
    //   }
    // };
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const userRes = await fetchWithAuth(`/api/users/${userId}`);

        if (!userRes.ok) {
          setErrorMessage("Failed to fetch user data.");
          setOpenError(true);
          return;
        }

        const userData = await userRes.json();

        if (userData.isProfileComplete) {
          const profileRes = await fetchWithAuth(`/api/profile/${userId}`);

          if (!profileRes.ok) {
            setErrorMessage("Failed to load profile.");
            setOpenError(true);
            return;
          }

          const profileData = await profileRes.json();

          setFormData({
            firstname: profileData.firstname || "",
            lastname: profileData.lastname || "",
            email: profileData.email || "",
            age: profileData.age || "",
            lat: profileData.lat || 0,
            lng: profileData.lng || 0,
            city: profileData.city || "",
            country: profileData.country || "",
            gender: profileData.gender || "",
            preferences: profileData.preferences || "",
            photos: profileData.photos || [],
            biography: profileData.biography || "",
          });

          if (Array.isArray(profileData.interests)) {
            setSelectedTags(profileData.interests);
          }

          setIsEditMode(true);
        } else {
          setIsEditMode(false);
        }

      } catch (error) {
        console.error("Error fetching profile:", error);
        setErrorMessage("Something went wrong while loading your profile.");
        setOpenError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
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

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   setIsSubmitting(true);

  //   const userId = localStorage.getItem("userId");
  //   const method = isEditMode ? "PUT" : "POST";
  //   console.log("Submitting profile data for userId:", userId, "with method:", method, "isEditMode:", isEditMode);
  //   const url = isEditMode ? `/api/profile/update/${userId}` : `/api/profile/postProfile`;
  //   console.log("send formData:", formData);

  //   try {
  //     const response = await fetchWithAuth(url, {
  //       method,
  //       headers: {
  //         "Content-Type": "application/json",
  //         authorization: `Bearer ${localStorage.getItem("token")}`,
  //       },
  //       body: JSON.stringify({
  //         email: formData.email,
  //         firstname: formData.firstname,
  //         lastname: formData.lastname,
  //         age: Number(formData.age),
  //         lat: position?.lat ?? formData.lat,
  //         lng: position?.lng ?? formData.lng,
  //         city: position?.city ?? formData.city,
  //         country: position?.country ?? formData.country,
  //         gender: formData.gender,
  //         preferences: formData.preferences,
  //         interests: selectedTags,
  //         photos,
  //         biography: formData.biography,
  //       })
  //     });

  //     console.log("Profile submission response:", response);
  //     if (response.ok) {
  //       router.push(`/home`);
  //     }
  //     else {
  //       console.error("Failed to submit profile:", response.status);
  //       alert("Failed to save profile. Please try again.");
  //     }
  //   } catch (error) {
  //     console.error("Error submitting profile:", error);
  //     alert("Error saving profile. Please try again.");
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
  
    const userId = localStorage.getItem("userId");
    const method = isEditMode ? "PUT" : "POST";
    const url = isEditMode
      ? `/api/profile/update/${userId}`
      : `/api/profile/postProfile`;
  
    try {
      const response = await fetchWithAuth(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          email: formData.email,
          firstname: formData.firstname,
          lastname: formData.lastname,
          age: Number(formData.age),
          lat: position?.lat ?? formData.lat,
          lng: position?.lng ?? formData.lng,
          city: position?.city ?? formData.city,
          country: position?.country ?? formData.country,
          gender: formData.gender,
          preferences: formData.preferences,
          interests: selectedTags,
          photos,
          biography: formData.biography,
        }),
      });
  
      // ✅ SUCCESS
      if (response.ok) {
        router.push("/home");
        return;
      }
  
      // ❌ ERROR HANDLING (IMPORTANT PART)
      let errorMsg = "Failed to save profile. Please try again.";
  
      try {
        const data = await response.json();
  
        errorMsg =
          data?.message ||
          data?.error ||
          `Request failed (${response.status})`;
  
        // Optional: nicer messages
        if (data?.error === "DUPLICATE_EMAIL") {
          errorMsg = "This email is already used. Please choose another one.";
        }
      } catch {
        errorMsg = `Request failed (${response.status})`;
      }
  
      setErrorMessage(errorMsg);
      setOpenError(true);
  
    } catch (error) {
      console.error("Error submitting profile:", error);
  
      setErrorMessage("Network error. Please check your connection.");
      setOpenError(true);
  
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsCancel(true)
    router.push("/home")
  }

  // Fix the Cancel button to actually call handleCancel
  const handleCancelClick = () => {
    router.push("/profile");
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rose-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-rose-200 gap-5 py-10">
      {/* Title */}
      <div className="w-full flex items-center justify-around pt-10">
        <h1 className="text-2xl font-semibold">Edit Profile</h1>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              className="bg-rose-200 border border-rose-400 hover:bg-rose-500 text-black px-10"
            >
              Cancel
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Discard changes?</AlertDialogTitle>
              <AlertDialogDescription>
                If you leave now, your profile changes will not be saved.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="flex justify-end gap-3">
              <AlertDialogCancel>Stay</AlertDialogCancel>
              <AlertDialogAction onClick={() => router.push("/profile")}>
                Leave Page
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
        <AlertDialog open={openError} onOpenChange={setOpenError}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Error</AlertDialogTitle>
              <AlertDialogDescription>
                {errorMessage}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogAction onClick={() => setOpenError(false)}>
              OK
            </AlertDialogAction>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Basic Info */}
      <div className="flex flex-col bg-white rounded-md border border-rose-400 p-10 mx-10 w-[52rem] shadow-md">
        <h2 className="text-xl mb-4 font-medium">Basic Information</h2>

        <div>
          <div className="grid grid-cols-2 gap-4">
            {/* First Name */}
            <div className="flex flex-col pb-2 gap-2">
              <Label htmlFor="firstname">First Name</Label>
              <Input
                id="firstname"
                type="text"
                value={formData.firstname}
                onChange={(e) => handleInputChange("firstname", e.target.value)}
                className="px-3 py-5 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
                placeholder="Enter your first name"
              />
            </div>

            {/* Last Name */}
            <div className="flex flex-col pb-2 gap-2">
              <Label htmlFor="lastname">Last Name</Label>
              <Input
                id="lastname"
                type="text"
                value={formData.lastname}
                onChange={(e) => handleInputChange("lastname", e.target.value)}
                className="px-3 py-5 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
                placeholder="Enter your last name"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col w-full col-span-2f pb-2 gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="px-3 py-5 border rounded-md focus:ring-2 focus:ring-rose-200 focus:border-rose-500 transition"
                placeholder="Enter your email"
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
                placeholder="Enter your age"
              />
            </div>

            {/* Location */}
          </div>
          <div className="flex flex-col pb-2 gap-2">
            <Label htmlFor="location">Location</Label>
            <Location position={position} setPosition={setPosition} />
          </div>
        </div>
      </div>

      {/* Gender & Preferences */}
      <div className="flex flex-col bg-white rounded-md border border-rose-400 p-10 mx-10 w-[52rem] shadow-md">
        <h2 className="text-xl mb-4 font-medium">Gender & Preferences</h2>
        <div className="flex flex-row gap-10">
          <div>
            <label className="block text-sm font-medium mb-2">Select your gender</label>
            <Select value={formData.gender}
              onValueChange={(value: string) => handleInputChange("gender", value)}>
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
            <Select value={formData.preferences}
              onValueChange={(value: string) => handleInputChange("preferences", value)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Choose preference" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Preference options</SelectLabel>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="non-binary">Non-binary</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="friendship">Friendship</SelectItem>
                  <SelectItem value="dating">Dating</SelectItem>
                  <SelectItem value="serious-relationship">Serious Relationship</SelectItem>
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
          placeholder="Tell us about yourself..."
          maxLength={500}
        />
        <p className="text-sm text-gray-600 mt-2">{(formData.biography?.length || 0)}/500 characters</p>
      </div>

      {/* Interests */}
      <div className="flex flex-col bg-white rounded-md border border-rose-400 p-10 mx-10 w-[52rem] shadow-md">
        <h2 className="text-xl mb-4 font-medium">Interests & Tags</h2>
        <InterestTagSelector INTERESTS={INTERESTS} selectedTags={selectedTags} setSelectedTags={setSelectedTags} />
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
          {isSubmitting ? "Saving..." : "Save Changes"}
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