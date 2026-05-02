import express from "express";
import Models from "./models/Models.js";
import routes from "./routes/index.js";
import dotenv from "dotenv";
import { createServer } from "http";
import path from "path";
import { pool } from './orm/orm.js';
import { Server } from "socket.io";
import cookieParser from "cookie-parser";
import jwt from 'jsonwebtoken'; 
import { seedUsersIfNeeded } from './seedUsers.js';
import passport from "./config/passport.js";
import session from "express-session";
import oauthRoutes from "./routes/oauth.js";
import profileRoutes from "./routes/profile.js";


dotenv.config();
const PORT = process.env.EXPRESS_PORT || 8000;

const app = express();

app.use(cookieParser()); // ✅ MUST come before routes

// app.use("/uploads", express.static("uploads"));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use(
  session({
    secret: "oauth_secret",
    resave: false,
    saveUninitialized: false,
  })
);


app.use(passport.initialize());
app.use(passport.session());

// 3️⃣ Body parsers (for JSON routes)
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));


app.use("/api/auth", oauthRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api", routes);

const server = createServer(app);

// Initialize socket.io Server
export const io = new Server(server, { 
    cors: {
        origin: "http://localhost:3000",
    },
});

// Socket middleware to verify token before connection
io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers?.token;

    // console.log("🔑 Verifying token:", process.env.TOKEN_SECRET, "----", token);
    if (!token) {
        console.log("❌ No token provided");
        return next(new Error("Authentication error"));
    }

    try {
        const decoded = jwt.verify(token, process.env.TOKEN_SECRET);
        socket.user = decoded; // attach user info (id, email, etc.)
        next();
    } catch (err) {
        console.log("❌ Invalid token:", err.message);
        next(new Error("Invalid token"));
    }
});

const InformFriendsAboutState = async (this_user_id, state) => {
    try {
        // Find all matched users
        const allfriend = await Models.User.all();

        const result = allfriend.filter(user => user.id !== this_user_id);

        // Inform each friend about the disconnection
        await Promise.all(result.map(async (friend) => {
            if (friend.is_active) {
                io.to(friend.socketid).emit(state, { user_id: this_user_id });
            }
        }));
    } catch (err) {
        console.error("Error informing friends about state change:", err);
    }
};

io.on("connection", async (socket) => {
    // Store socket ID in the database
    const userId = socket.user.id;
    console.log("✅ Socket connected:", userId, socket.id);
    InformFriendsAboutState(userId, "friend-connected");

    io.emit("user_status_changed", {
        userId: Number(userId),
        isOnline: true,
        status: "Online Now",
        lastSeen: new Date().toISOString(),
    });

    await Models.User.updateById(userId, {
        socketid: socket.id,
        is_active: true, // Set user as online
        last_seen: new Date().toISOString(), // Update last seen
    });

    socket.on("join_profile_room", (data) => {
        socket.join(`profile_${data.profileId}`);
        console.log(`👤 User joined profile room: profile_${data.profileId}`);
    });

    socket.on("leave_profile_room", (data) => {
        socket.leave(`profile_${data.profileId}`);
        console.log(`👤 User left profile room: profile_${data.profileId}`);
    });

    // ✅ Join likes room
    socket.on("join_profile_likes", ({ profileId }) => {
        const room = `likes_${profileId}`;
        socket.join(room);
        console.log(`❤️ User ${userId} joined LIKE room for profile ${profileId}`);
    });

    // ✅ Leave likes room
    socket.on("leave_profile_likes", ({ profileId }) => {
        const room = `likes_${profileId}`;
        socket.leave(room);
        console.log(`💔 User ${userId} left LIKE room for profile ${profileId}`);
    });

    socket.on("join_profile", ({ profileId }) => {
        const room = `profile_${profileId}`;
        socket.join(room);

        // Get current viewers count
        const count = io.sockets.adapter.rooms.get(room)?.size || 0;

        // Emit to ALL clients in the room including the new one
        io.to(room).emit("viewers_count", {
        profileId: profileId,
        count: count,
        });

        console.log(
        `👤 User ${userId} joined profile ${profileId}, viewers: ${count}`
        );
    });

    socket.on("leave_profile", ({ profileId }) => {
        const room = `profile_${profileId}`;
        socket.leave(room);

        // Get updated viewers count
        const count = io.sockets.adapter.rooms.get(room)?.size || 0;

        // Emit to remaining clients in the room
        io.to(room).emit("viewers_count", {
        profileId: profileId,
        count: count,
        });

        console.log(
        `👤 User ${userId} left profile ${profileId}, viewers: ${count}`
        );
    });

    socket.on("disconnect", async () => {

        console.log("❌ Socket disconnected:", socket.id);
        InformFriendsAboutState(userId, "friend-disconnected");
        io.emit("user_status_changed", {
            userId: Number(userId),
            isOnline: false,
            status: "Last seen recently",
            lastSeen: new Date().toISOString()
        });

        await Models.User.updateById(userId, {
            socketid: null,
            is_active: false,
            last_seen: new Date().toISOString(), // Update last seen
        });
    });

    socket.on("call-rejected", async ({ from, to }) => {
        const rejectedfrom = from;
        const rejectedto = to;
        console.log(`Call rejected from ${rejectedfrom} to ${rejectedto}`);
        
        const toUser = await Models.User.findById(rejectedto);
        if (toUser && toUser.is_active) {
            socket.to(toUser.socketid).emit("call-rejected", { from: rejectedfrom, to: rejectedto });
        }
    });

    socket.on("call-request-cancelled", async ({ from, to }) => {
        const cancelledfrom = from;
        const cancelledto = to;
        console.log(`Call request cancelled from ${cancelledfrom} to ${cancelledto}`);

    const toUser = await Models.User.findById(cancelledto);
    if (toUser && toUser.is_active) {
      socket.to(toUser.socketid).emit("call-request-cancelled", {
        from: cancelledfrom,
        to: cancelledto,
      });
    }
  });

  socket.on("call-closed-by-remote", async ({ from, to }) => {
    const closedfrom = from;
    const closedto = to;
    console.log(`Call closed by remote from ${closedfrom} to ${closedto}`);

    const toUser = await Models.User.findById(closedto);
    if (toUser && toUser.is_active) {
      socket
        .to(toUser.socketid)
        .emit("call-closed-by-remote", { from: closedfrom, to: closedto });
    }
  });

  socket.on("remote-in-call", async ({ from, to }) => {
    const remotefrom = from;
    const remoteto = to;
    console.log(
      `Remote user is already in call from ${remotefrom} to ${remoteto}`
    );

    const toUser = await Models.User.findById(remoteto);
    if (toUser && toUser.is_active) {
      socket
        .to(toUser.socketid)
        .emit("remote-in-call", { from: remotefrom, to: remoteto });
    }
  });
});

server.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  try {
    let retry = 10;
    let client;
    while (retry > 0) {
        try {
            client = await pool.connect();
            break;
        } catch (error) {
            console.error("Database is not ready to accept connections !", error);
            retry--;
            if (retry === 0) {
                console.error("Max retries reached. Exiting...");
                process.exit(1);
            }
            await new Promise((res) => setTimeout(res, 5000));
        }
    }
    client.release();
    for (const [, model] of Object.entries(Models)) {
      await model.migrate();
    }
    console.log("✅ Ready!");
    await seedUsersIfNeeded();
  } catch (error) {
    console.error("Error during server startup:", error);
  }
});

app.delete("/api/table/:name", async (req, res) => {
  const { name } = req.params;
  try {
    await pool.query(`DROP TABLE IF EXISTS ${name} CASCADE`);
    res.send(`Table ${name} dropped`);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});