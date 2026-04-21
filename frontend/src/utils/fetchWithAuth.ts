export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");

  // Add Authorization header automatically
  const headers = {
    ...options.headers,
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };

  const response = await fetch(url, { ...options, headers });

  // If token expired or invalid, force logout
  if (response.status === 401) {
    console.warn("⚠️ Token expired or invalid — logging out user...");
    logoutUser();
  }

  return response;
}

function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  window.location.href = "/login";
}
