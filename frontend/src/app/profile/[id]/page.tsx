"use client"

import { useState, useEffect, use } from "react"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, Eye, Star, Edit, MapPin, Briefcase, GraduationCap } from "lucide-react"
import Link from "next/link"
import { HeartHandshake } from "lucide-react"
import { useParams } from "next/navigation"
import { is } from "zod/v4/locales"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Share2, Flag, Ban, MessageCircle } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { GlobalContext } from "@/app/index";
import { useContext } from "react";
import io from "socket.io-client";
import { fetchWithAuth } from "@/utils/fetchWithAuth";


export default function ProfilePage() {

  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("about")
  const [profile, setProfile] = useState<any>(null)
  const { id } = useParams()        // ✅ get the dynamic route param
  const [isConnected, setIsConnected] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [showUnlikeDialog, setShowUnlikeDialog] = useState(false);
  const [shadowRebortDialog, setShadowRebortDialog] = useState(false);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [resultDialog, setResultDialog] = useState({ open: false, title: "", description: "" });

  // const [viewersCount, setViewersCount] = useState(0);

  const context = useContext(GlobalContext);
  const socket = context?.socket; // Get socket from context

  const [thisUserId, setThisUserId] = useState<string | null>(null);

  const [viewers, setViewers] = useState<any[]>([]);
  const [loadingViewers, setLoadingViewers] = useState(false);
  const [likers, setLikers] = useState<any[]>([]);
  const [loadingLikers, setLoadingLikers] = useState(false);

  // Fetch profile likers function
  const fetchProfileLikers = async () => {
    if (Number(id) !== Number(thisUserId)) return;

    console.log("📥 Fetching profile likers for profile ID:", id);
    setLoadingLikers(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetchWithAuth(`/api/profile/${id}/likers`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setLikers(data.likers || []);
        console.log("✅ Fetched profile likers:", data.likers);
      }
    } catch (error) {
      console.error('❌ Error fetching profile likers:', error);
    } finally {
      setLoadingLikers(false);
    }
  };

  // In your frontend socket setup
  useEffect(() => {
    if (!socket) return;

    // Listen for user online/offline status changes
    socket.on("user_status_changed", (data) => {
      console.log("🔵 User status changed:", data);

      if (data.userId === Number(id)) {
        setProfile(prev => prev ? {
          ...prev,
          isOnline: data.isOnline,
          onlineStatus: data.status,
          lastSeen: data.lastSeen
        } : prev);
      }
    });

    return () => {
      socket.off("user_status_changed");
    };
  }, [socket, id]);

  // Fetch likers when activity tab is active
  useEffect(() => {
    if (Number(id) === Number(thisUserId) && activeTab === "activity") {
      fetchProfileLikers();
    }
  }, [activeTab, id, thisUserId]);

  // Real-time listener for new likes
  useEffect(() => {
    if (!socket || Number(id) !== Number(thisUserId)) return;

    console.log("🎯 Setting up real-time profile like listener");

    // Listen for new profile likes in real-time
    socket.on("new_profile_like", (data) => {
      console.log("❤️ New profile like received:", data);

      // Add the new liker to the top of the list
      setLikers(prev => [data.liker, ...prev]);

      // Update the total likes count
      setProfile(prev => prev ? {
        ...prev,
        profilelikes: data.totalLikes
      } : prev);
    });

    return () => {
      socket.off("new_profile_like");
    };
  }, [socket, id, thisUserId]);

  // Add this ONE useEffect to your frontend
  useEffect(() => {
    if (!socket) return;

    // Listen for real-time status updates
    socket.on("profile_status_update", (data) => {
      console.log("🔄 Profile status update received:", data);

      // If this update is for the current profile we're viewing
      if (data.profileId === Number(id)) {
        // Update all statuses in real-time
        if (data.isConnected !== undefined) setIsConnected(data.isConnected);
        if (data.isLiked !== undefined) setIsLiked(data.isLiked);
        if (data.hasLikedYou !== undefined) {
          setProfile(prev => prev ? { ...prev, hasLikedYou: data.hasLikedYou } : prev);
        }
      }
    });

    return () => {
      socket.off("profile_status_update");
    };
  }, [socket, id]);

  // Add this useEffect for real-time viewers
  useEffect(() => {
    if (!socket || Number(id) !== Number(thisUserId)) return;

    console.log("🎯 Setting up real-time profile view listener");

    // Listen for new profile views in real-time
    socket.on("new_profile_view", (data) => {
      console.log("👀 New profile view received:", data);

      // Add the new viewer to the top of the list
      setViewers(prev => [data.viewer, ...prev]);

      // Update the total views count
      setProfile(prev => prev ? {
        ...prev,
        profileviews: data.totalViews
      } : prev);
    });

    return () => {
      socket.off("new_profile_view");
    };
  }, [socket, id, thisUserId]);

  // Join the profile room for real-time updates
  useEffect(() => {
    if (!socket || Number(id) !== Number(thisUserId)) return;

    console.log("🎯 Joining profile room for real-time updates");
    socket.emit("join_profile_room", { profileId: Number(id) });

    return () => {
      socket.emit("leave_profile_room", { profileId: Number(id) });
    };
  }, [socket, id, thisUserId]);

  // Fetch profile viewers function
  const fetchProfileViewers = async () => {
    if (Number(id) !== Number(thisUserId)) return;

    console.log("📥 Fetching profile viewers for profile ID:", id);
    setLoadingViewers(true);
    console.log("🔄 Loading viewers state set to true", loadingViewers);
    try {
      const token = localStorage.getItem("token");
      const response = await fetchWithAuth(`/api/profile/${id}/viewers`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setViewers(data.viewers || []);
        console.log("✅ Fetched profile viewers:", data.viewers);
      }
    } catch (error) {
      console.error('❌ Error fetching profile viewers:', error);
    } finally {
      console.log("🔄 Loading viewers state set to false", loadingViewers);
      setLoadingViewers(false);
    }
  };

  // Fetch viewers when activity tab is active
  useEffect(() => {
    console.log("🔄 Active tab changed to:", activeTab);
    console.log("👤 Current profile ID:", id);
    console.log("👤 Logged-in user ID:", thisUserId);

    if (Number(id) === Number(thisUserId) && activeTab === "activity") {
      fetchProfileViewers();
    }
  }, [activeTab, id, thisUserId]);

  // Add this to debug
  useEffect(() => {
    console.log("🔍 Current Profile Data:", {
      id: id,
      thisUserId: thisUserId,
      isOwnProfile: Number(id) === Number(thisUserId),
      profilelikes: profile?.profilelikes,
      profileviews: profile?.profileviews
    });
  }, [profile, id, thisUserId]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setThisUserId(localStorage.getItem("userId"));
    }
  }, []);

  // Join profile room for real-time viewers count
  useEffect(() => {
    if (!id || !socket) return;

    console.log("🎯 Joining profile room:", id);

    socket.emit("join_profile", { profileId: Number(id) });
    socket.on("viewers_count", count => {
      console.log("👥 Live viewers count:", count);
    });

    return () => {
      console.log("🧹 Leaving profile room:", id);
      socket.emit("leave_profile", { profileId: Number(id) });
      socket.off("viewers_count");
    };
  }, [id, socket]);

  // Send profile view event
  useEffect(() => {
    if (!id || !thisUserId) return;

    const profileId = Number(id);
    const viewerId = Number(thisUserId);
    // Prevent self-views
    if (profileId === viewerId) {
      console.log("👤 Skipping self-view");
      return;
    }
    const sendProfileView = async () => {
      try {
        const response = await fetchWithAuth("/api/profile/view", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            viewedId: Number(id),
          }),
        });

        if (response.ok) {
          console.log("✅ Profile view recorded");
        }
      } catch (error) {
        console.error("❌ Error recording profile view:", error);
      }
    };

    sendProfileView();
  }, [id, thisUserId]);

  // Listen for real-time view updates
  useEffect(() => {
    const handler = (event: any) => {
      console.log("🎯 Window event received:", event.detail);
      const { totalViews } = event.detail;
      setProfile(prev => ({
        ...prev,
        profileviews: totalViews
      }));
    };

    window.addEventListener("profileviewed", handler);
    return () => window.removeEventListener("profileviewed", handler);
  }, []);

  // Join likes room
  useEffect(() => {
    if (!id || !socket) return;

    socket.emit("join_profile_likes", { profileId: Number(id) });

    // Handle likes_updated event from likes room
    socket.on("likes_updated", (data) => {
      console.log("❤️ Likes updated from room:", data);
      if (data.profileId === Number(id)) {
        setProfile(prev => prev ? { ...prev, profilelikes: data.totalLikes } : prev);
      }
    });

    // Also handle the specific events your backend is emitting
    socket.on("profile_liked", (data) => {
      console.log("❤️ Profile liked event:", data);
      if (data.likedId === Number(id)) {
        setProfile(prev => prev ? { ...prev, profilelikes: data.totalLikes } : prev);
      }
    });

    socket.on("profile_unliked", (data) => {
      console.log("💔 Profile unliked event:", data);
      if (data.likedId === Number(id)) {
        setProfile(prev => prev ? { ...prev, profilelikes: data.totalLikes } : prev);
      }
    });

    return () => {
      socket.emit("leave_profile_likes", { profileId: Number(id) });
      socket.off("likes_updated");
    };
  }, [id, socket]);

  useEffect(() => {
    console.log("📊 Current profile views:", profile?.profileviews);
  }, [profile?.profileviews]);

  const [hasReported, setHasReported] = useState(false);

  // Check if user already reported when profile loads
  useEffect(() => {
    if (!id || !thisUserId) return;

    const checkReportStatus = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetchWithAuth(`/api/reports/check-status/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setHasReported(data.hasReported);
        }
      } catch (error) {
        console.error("Error checking report status:", error);
      }
    };

    checkReportStatus();
  }, [id, thisUserId]);

  useEffect(() => {
    if (!id)
      return;
    const token = localStorage.getItem("token");
    const fetchProfile = async () => {
      try {
        const response = await fetchWithAuth(`/api/profile/${id}`, {
          credentials: 'include', // This sends cookies automatically
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          console.log("hello error --------------------> :", response.status);
          throw new Error("Failed to fetch profile");
        }
        const profile = await response.json();
        profile.fameRating = profile.fameRating; // Mocked value for demonstration
        profile.profilelikes = profile.profilelikes || 0; // Ensure it has a value
        setProfile(profile);
        console.log("Fetched profile profile:", profile);
        console.log("profile Views --------------------> :", profile.profileviews);
        console.log("profile Likes --------------------> :", profile.profilelikes);
        console.log("🎯 Fame rating field:", profile.famerating);

        // 🔥 ADD THIS: Check the actual like status from database
        const checkLikeStatus = async () => {
          try {
            const statusResponse = await fetchWithAuth(`/api/profile/check-status/${id}`, {
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });

            if (statusResponse.ok) {
              const statusData = await statusResponse.json();
              console.log("🔍 Status check result:", statusData);

              // Update states with REAL data from database
              setIsLiked(statusData.isLiked);
              setIsConnected(statusData.isConnected);

              // Update profile with real data
              setProfile({
                ...profile,
                hasLikedYou: statusData.hasLikedYou,
                profilelikes: profile.profilelikes || 0,
                profileviews: profile.profileviews || 0
              });
            }
          } catch (error) {
            console.error("Error checking status:", error);
          }
        };

        await checkLikeStatus();

      } catch (error) {
        console.error("Error fetching profile data:", error);
      }
    };

    fetchProfile();
  }, [id]);

  // Update handleLike to work with real data
  const handleLike = async () => {
    try {
      // Immediately update UI optimistically
      setIsLiked(true);

      const res = await fetchWithAuth("/api/profile/like", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ likedId: Number(id) }),
      });

      const data = await res.json();

      // Update likes count
      setProfile(prev => prev ? {
        ...prev,
        profilelikes: data.totalLikes
      } : prev);

    } catch (error) {
      // Revert on error
      setIsLiked(false);
      console.log(error);
    }
  };

  // Update confirmUnlike to reset properly
  const confirmUnlike = async () => {
    try {
      const res = await fetchWithAuth("/api/profile/unlike", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ likedId: Number(id) }),
      });

      const data = await res.json();

      // Reset ALL statuses
      setIsLiked(false);
      setIsConnected(false);
      setProfile(prev => prev ? {
        ...prev,
        profilelikes: data.totalLikes,
        hasLikedYou: false
      } : prev);

      setShowUnlikeDialog(false);
    } catch (err) {
      console.log(err);
    }
  };

  const handleUnlike = () => {
    setShowUnlikeDialog(true)
  }

  const handleReport = () => {
    setShadowRebortDialog(true);
  }
  const handleBlock = () => {

    setShowBlockDialog(true);
  }
  const confirmBlock = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetchWithAuth("/api/users/block", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          blockedId: Number(id)
        }),
      });
      if (response.ok) {
        setShowBlockDialog(false);

        setResultDialog({
          open: true,
          title: "User Blocked",
          description: "The user has been successfully blocked."
        });

        setTimeout(() => {
          window.location.href = "/home";
        }, 2000);

      } else {
        setResultDialog({
          open: true,
          title: "Block Failed",
          description: "You have already blocked this user."
        });
      }

    } catch (error) {
      console.error("Block failed:", error);

      setResultDialog({
        open: true,
        title: "Error",
        description: "Something went wrong while blocking this user."
      });
    }
  };

  const confirmReport = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetchWithAuth("/api/reports/fake-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          reportedUserId: Number(id),
          reason: "fake_account"
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setShadowRebortDialog(false);
        setResultDialog({
          open: true,
          title: "User Reported",
          description: `Report submitted successfully. Total reports: ${data.totalReports}`
        });

      } else {
        setResultDialog({
          open: true,
          title: "Report Failed",
          description: data.error || "Failed to report user"
        });
      }

    } catch (error) {
      console.error("Report failed:", error);

      setResultDialog({
        open: true,
        title: "Error",
        description: "Something went wrong while reporting."
      });
    }
  };

  if (!profile) return <p>Loading...</p>  // ✅ prevent crashing
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-red-500 text-xl">Error: {error}</p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header Card */}
        <Card className="mb-6 overflow-hidden border-rose-200 bg-white/80 backdrop-blur-sm">
          <div className="relative h-64 bg-gradient-to-r from-rose-300 to-pink-400">
            <div className="absolute inset-0 flex justify-center items-center">
              <Link href="/home" className="flex items-center space-x-2 opacity-30">
                <p className="text-8xl text-black"> M3A </p>
                <HeartHandshake className="w-12 h-12 text-rose-400 hover:text-rose-600" />
                <p className="text-8xl text-black"> M3A </p>
              </Link>
            </div>
          </div>
          <CardContent className="relative -mt-20 px-6 pb-6">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
              {/* Profile Picture */}
              <div className="relative">
                <div className="w-40 h-40 rounded-2xl overflow-hidden border-4 border-white shadow-xl">
                  {/* <Image
                    src={profile.icon || profile.photos[0]}
                    alt="test"
                    width={160}
                    height={160}
                    className="object-cover w-full h-full"
                  /> */}
                  {/* <Image
                    src={profile.icon || profile.photos?.[0] || "/rose/rose3.jpg"}
                    alt="profile"
                    width={160}
                    height={160}
                    className="object-cover w-full h-full"
                  /> */}
                  <Image
                    src={profile.icon || profile.photos?.[0] || "/rose/rose3.jpg"}
                    alt="profile"
                    width={160}
                    height={160}
                    unoptimized   // 🔥 IMPORTANT
                    className="object-cover w-full h-full"
                  />
                </div>
                {Number(id) === Number(thisUserId) ? (
                  <div
                    className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full border-4 border-white bg-green-500"
                  />
                ) : profile?.isOnline ? (
                  <div
                    className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full border-4 border-white bg-green-500"
                  />
                ) : (
                  <div
                    className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full border-4 border-white bg-gray-400"
                  />
                )
                }
                <div className="absolute -bottom-2 -left-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg">
                  <Star className="w-4 h-4 fill-current" />
                  {profile.famerating}
                </div>
              </div>

              {/* Profile Info */}
              <div className="flex-1">
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900">
                        {profile.firstname} {profile.lastname} , {profile.age}
                      </h1>
                      {/* show likes you if user make like  */}

                      <div className="flex flex-wrap gap-3 mt-2 text-gray-600">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {profile.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {profile.occupation}
                        </span>
                        <span className="flex items-center gap-1">
                          <GraduationCap className="w-4 h-4" />
                          {profile.education}
                        </span>
                      </div>
                      <div className="mt-2">
                        {Number(id) === Number(thisUserId) ? (
                          // Always show "Online" for own profile
                          <span className="inline-block text-green-600 text-[15px] font-bold px-2 py-1 rounded-full">
                            ● Online Now
                          </span>
                        ) : profile?.isOnline ? (
                          // Other user is online
                          <span className="inline-block text-green-600 text-[15px] font-bold px-2 py-1 rounded-full">
                            ● Online Now
                          </span>
                        ) : (
                          // Other user is offline
                          <span className="inline-block text-gray-400 text-[15px] font-bold px-2 py-1 rounded-full">
                            ● {profile?.onlineStatus || "Last seen recently"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="absoult flex flex-col items-end gap-2 mb-10">
                      {Number(id) === Number(thisUserId) && (
                        // <Link href="/edit">
                        <Link href={`/edit/`}>
                          <Button className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600">
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Profile
                          </Button>
                        </Link>)}
                      <div className="flex flex-col gap-2">
                        {isConnected && (
                          <Badge className="relative top-10 bg-gradient-to-r from-green-500 to-emerald-500 text-white">Connected</Badge>
                        )}
                        {
                          isLiked && !isConnected &&
                          (
                            <Badge className="relative top-10 bg-gradient-to-r from-rose-500 to-pink-500 text-white">Liked</Badge>
                          )
                        }
                        {profile.hasLikedYou && !isLiked && (
                          <Badge className="relative top-10 bg-gradient-to-r from-purple-500 to-pink-500 text-white">Likes You</Badge>
                        )}

                      </div>
                    </div>
                  </div>

                  {/* Stats - Only show to profile owner */}
                  {Number(id) === Number(thisUserId) && (
                    <div className="flex gap-6 mt-4 pt-4 border-t border-gray-200">
                      {/* Profile Views */}
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center">
                          <Eye className="w-5 h-5 text-rose-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">
                            {profile.profileviews || 0} Profile Views
                          </p>
                        </div>
                      </div>

                      {/* Likes */}
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                          <Heart className="w-5 h-5 text-pink-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">
                            {profile.profilelikes || 0} Likes
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        {Number(id) !== Number(thisUserId) && (
          <div className="flex flex-wrap gap-3 mb-6">
            {isConnected ? (
              <>
                <Link href={`/chat?friendId=${id}`} className="rounded-lg px-2 flex items-center justify-center border border-rose-300 text-white hover:text-rose-600 bg-black hover:bg-white flex-1 md:flex-none">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Send Message
                </Link>
                <Button
                  onClick={handleUnlike}
                  variant="outline"
                  className="border-rose-300 text-rose-600 hover:bg-rose-50 flex-1 md:flex-none bg-transparent"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Disconnect
                </Button>
              </>
            ) : isLiked ? (
              <>
                <Button
                  onClick={handleUnlike}
                  className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 flex-1 md:flex-none"
                >
                  <Heart className="w-4 h-4 mr-2 fill-current" />
                  Unlike
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={handleLike}
                  className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 flex-1 md:flex-none"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Like Profile
                </Button>
              </>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-gray-300 bg-transparent">
                  More
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleReport} className="text-orange-600">
                  <Flag className="w-4 h-4 mr-2" />
                  {hasReported ? "Already Reported" : "Report User"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleBlock} className="text-red-600">
                  <Ban className="w-4 h-4 mr-2" />
                  Block User
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>)}



        {/* Tabs Section */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/80 backdrop-blur-sm border border-rose-200 p-1">
            <TabsTrigger
              value="about"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
            >
              About
            </TabsTrigger>
            <TabsTrigger
              value="photos"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
            >
              Photos
            </TabsTrigger>

            {/* activties */}
            {Number(id) === Number(thisUserId) && (
              <TabsTrigger
                value="activity"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
              >
                Activity
              </TabsTrigger>
            )}
          </TabsList>

          {/* About Tab */}
          <TabsContent value="about" className="space-y-6">
            <Card className="border-rose-200 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">About Me</h2>
                <p className="text-gray-700 leading-relaxed">{profile.biography}</p>
              </CardContent>
            </Card>

            <Card className="border-rose-200 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Interests</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest: string, index: number) => (
                    console.log("Rendering interest:", interest),
                    <Badge
                      key={index}
                      className="bg-gradient-to-r from-rose-100 to-pink-100 text-rose-700 hover:from-rose-200 hover:to-pink-200 px-4 py-2 text-sm border border-rose-300"
                    >
                      {interest}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-rose-200 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Details</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Gender</span>
                      <span className="font-semibold text-gray-900">{profile.gender}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Looking for</span>
                      <span className="font-semibold text-gray-900">{profile.preferences}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-rose-200 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Fame Rating</h2>
                  <div className="flex items-center gap-4">
                    <div className="text-5xl font-bold bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">
                      {profile.famerating}
                    </div>
                    <div className="flex-1">
                      <div className="flex gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${star <= Math.floor(profile.famerating) ? "fill-rose-500 text-rose-500" : "text-gray-300"
                              }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600">Based on profile activity and engagement</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Photos Tab */}
          <TabsContent value="photos">
            <Card className="border-rose-200 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">My Photos</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {profile.photos.map((photo: string, index: number) => (
                    <div key={index} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer">
                      {/* <Image
                        src={photo || "/placeholder.svg"}
                        alt={`Photo ${index + 1}`}
                        fill
                        className="object-cover transition-transform group-hover:scale-110"
                      /> */}
                      <Image
                        src={photo || "/placeholder.svg"}
                        alt={`Photo ${index + 1}`}
                        fill
                        unoptimized   // 🔥 ADD HERE TOO
                        className="object-cover transition-transform group-hover:scale-110"
                      />
                      {index === 0 && (
                        <div className="absolute top-2 right-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                          Profile
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity" className="space-y-6">

            <Card className="border-rose-200 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Who Viewed Your Profile</h2>

                {loadingViewers ? (
                  // Loading state
                  <div className="space-y-3">
                    {[1, 2, 3].map((skeleton) => (
                      <div key={skeleton} className="flex items-center gap-4 p-3 rounded-lg">
                        <div className="w-12 h-12 rounded-full bg-gray-200 animate-pulse"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                          <div className="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
                        </div>
                        <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                ) : viewers.length === 0 ? (
                  // Empty state
                  <div className="text-center py-8">
                    <div className="text-gray-400 mb-2">No views yet</div>
                    <p className="text-sm text-gray-500">When people view your profile, they'll appear here.</p>
                  </div>
                ) : (
                  // Real viewers list
                  <div className="space-y-3">
                    {viewers.map((viewer) => (
                      <div
                        key={viewer.id}
                        className="flex items-center gap-4 p-3 rounded-lg hover:bg-rose-50 transition-colors"
                      >
                        <div className="w-12 h-12 rounded-full overflow-hidden">
                          <Image
                            src={viewer.avatar_url}
                            alt={viewer.name}
                            width={48}
                            height={48}
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{viewer.name}</p>
                          <p className="text-sm text-gray-600">{viewer.time_ago}</p>
                        </div>
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                          onClick={() => window.location.href = `/profile/${viewer.id}`}
                        >
                          View Profile
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Replace the "Who Liked You" card with this */}
            <Card className="border-rose-200 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Who Liked You</h2>

                {loadingLikers ? (
                  // Loading skeleton
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((skeleton) => (
                      <div key={skeleton} className="relative aspect-square rounded-xl overflow-hidden bg-gray-200 animate-pulse">
                        <div className="absolute top-2 right-2">
                          <Heart className="w-6 h-6 text-gray-300" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : likers.length === 0 ? (
                  // Empty state
                  <div className="text-center py-8">
                    <div className="text-gray-400 mb-2">No likes yet</div>
                    <p className="text-sm text-gray-500">When people like your profile, they'll appear here.</p>
                  </div>
                ) : (
                  // Real likers grid
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {likers.map((liker) => (
                      <div
                        key={liker.id}
                        className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer border-2 border-rose-100"
                        onClick={() => window.location.href = `/profile/${liker.id}`}
                      >
                        <Image
                          src={liker.avatar_url}
                          alt={liker.name}
                          fill
                          className="object-cover"
                          onError={(e) => {
                            e.target.src = '/rose/rose3.jpg';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                          <p className="text-white font-semibold text-sm">{liker.name}</p>
                        </div>
                        <div className="absolute top-2 right-2">
                          <Heart className="w-6 h-6 fill-rose-500 text-rose-500" />
                        </div>
                        <div className="absolute bottom-2 left-2">
                          <p className="text-white text-xs bg-black/50 px-2 py-1 rounded-full">
                            {liker.time_ago}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Unlike Dialog */}
      <AlertDialog open={showUnlikeDialog} onOpenChange={setShowUnlikeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-600" />
              {isConnected ? "Disconnect" : "Unlike"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isConnected
                ? "You will no longer be connected with this user and won't be able to chat with them."
                : "You will remove your like from this user's profile."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={confirmUnlike} className="bg-rose-600 hover:bg-rose-700">
            {isConnected ? "Disconnect" : "Unlike"}
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={shadowRebortDialog} onOpenChange={setShadowRebortDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Flag className="w-5 h-5 text-orange-600" />
              Report Fake Account
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to report this user as a fake account?
              This helps us keep our community safe.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="p-3 bg-orange-50 rounded-md">
            <p className="text-sm text-orange-800">
              <strong>Note:</strong> After 3 reports, this account will be automatically hidden for review.
            </p>
          </div>

          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmReport}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Report Fake Account
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Ban className="w-5 h-5 text-red-600" />
              Block User
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to block this user? They will no longer be able to contact you.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={confirmBlock} className="bg-red-600 hover:bg-red-700">
            Block
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={resultDialog.open} onOpenChange={(v) =>
        setResultDialog(prev => ({ ...prev, open: v }))
      }>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {resultDialog.title}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {resultDialog.description}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogAction
            onClick={() =>
              setResultDialog(prev => ({ ...prev, open: false }))
            }
          >
            <Link href="/home">
              OK
            </Link>
          </AlertDialogAction>

        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
