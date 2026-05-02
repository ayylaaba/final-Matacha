import jwt from "jsonwebtoken";

export const JWT_SECRET = process.env.TOKEN_SECRET;

// ✅ Generate token
export const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn:  '24h' }
  );
};

// ✅ Middleware to verify token
export const verifyToken = (req, res, next) => {
  try {
    // 1️⃣ Try to get token from Authorization header or cookie
    const token =
      req.cookies.access_token ||
      req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }
        // console.log("Token received:", token);
        // console.log("Using secret:", JWT_SECRET);

    // 2️⃣ Verify it
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // now available in other routes

    next();
  } catch (err) {
    console.error("JWT verification error:");
    console.error("Error message:", err.message);
    // return res.status(200).json({ 
    //     redirect: true, 
    //     message: "Already logged in", 
    //     redirectTo: "/login" 
    //   });
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const redirectIfAuthenticated = (req, res, next) => {
  const publicPaths = ["/login", "/register", "/verify-email", "/forgot-password"];

  // don't redirect on public pages
  if (publicPaths.includes(req.path)) {
    return next();
  }

  const token =
    req.cookies.access_token ||
    req.headers.authorization?.split(" ")[1];

  if (token) {
    return res.status(200).json({
      redirect: true,
      message: "Already logged in",
      redirectTo: "/"
    });
  }

  next();
};

// ✅ NEW: Check if user is authenticated (for frontend routes)
export const checkAuth = (req, res) => {
  try {
    const token =
      req.cookies.access_token ||
      req.headers.authorization?.split(" ")[1];

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      return res.json({ authenticated: true, user: decoded });
    }
    
    return res.json({ authenticated: false });

  } catch (err) {
    return res.json({ authenticated: false });
  }
};
