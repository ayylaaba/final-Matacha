"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function OAuthSuccess() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get("token");
    const userId = params.get("userId");

    const complete = params.get("complete");
    console.log("Received token:", token);
    console.log("Received complete:", complete);
    console.log("i am go to edit page");
    if (!token || !userId) return;

    // ✅ STORE EVERYTHING
    localStorage.setItem("token", token);
    localStorage.setItem("userId", userId);

    router.replace("/edit");
  }, []);

  return <p>Signing you in...</p>;
}

