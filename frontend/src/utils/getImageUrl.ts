// export const getImageUrl = (path?: string) => {
//     if (!path) return "/rose/rose3.jpg";
  
//     // already full URL
//     if (path.startsWith("http")) return path;
  
//     // convert relative → full
//     return `${process.env.NEXT_PUBLIC_APP_URL}${path}`;
//   };


export const getImageUrl = (icon?: string | null) => {
  const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://localhost:443";

  if (!icon) return "";

  console.log("🧠 FRONT RAW ICON:", icon);

  // Fix duplicated URL
  if (icon.includes(BASE_URL + BASE_URL)) {
      const fixed = icon.replace(BASE_URL, "");
      console.log("🔥 FIXED DOUBLE URL:", fixed);
      return fixed;
  }

  // Already full URL
  if (icon.startsWith("http://") || icon.startsWith("https://")) {
      console.log("✅ FRONT FULL URL:", icon);
      return icon;
  }

  // Relative path
  const cleanPath = icon.startsWith("/") ? icon : `/${icon}`;
  const finalUrl = `${BASE_URL}${cleanPath}`;

  console.log("🛠️ FRONT BUILT URL:", finalUrl);

  return finalUrl;
};