import Models from "../models/Models.js";

// Add this function
export const EnsureMinimumUsers = async (req, res, next) => {
  try {
    const users = await Models.User.all();
    if (users.length < 500) {
      console.log(`Only ${users.length} users found. Creating more...`);
      const { faker } = await import("@faker-js/faker");
      const bcrypt = await import("bcrypt");

      const toCreate = 500 - users.length;
      for (let i = 0; i < toCreate; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        await Models.User.create({
          username: faker.internet
            .username({ firstName, lastName })
            .toLowerCase(),
          email: faker.internet.email({ firstName, lastName }),
          password: bcrypt.hashSync("password123", 10),
          firstname: firstName,
          lastname: lastName,
          icon: faker.image.avatar(),
          peerjsid: faker.string.uuid(),
          is_active: true,
          isprofilecomplete: true,
        }).catch(() => {}); // Ignore duplicates
      }
      console.log(`✅ Created ${toCreate} new users`);
    }
    next();
  } catch (error) {
    console.error("Error ensuring users:", error);
    next();
  }
};

// export const GetAllUsers = async (req, res) => {
//     try {
//         const this_user_id = req.user.id;
//         const allUsers = (await Models.User.all()).filter(
//             user => user.id !== this_user_id
//         );

//         const result = allUsers.map(user => ({
//             id: user.id,
//             username: user.username,
//             firstname: user.firstname,
//             lastname: user.lastname,
//             icon: user.icon,
//             age: user.age,
//             location: user.location,
//             tags: user.tags,
//             is_active: user.is_active
//         }));

//         res.json(result);
//     } catch (err) {
//         console.log("Error in GetAllUsers: ", err);
//         res.status(500).json({message: 'Internal Server Error'});
//     }
// };

export const GetAllUsers = async (req, res) => {
  try {
    const this_user_id = req.user.id;

    // get all users
    const allUsers = await Models.User.all();

    // get block relations
    const blocks = await Models.Block.all();

    // users I blocked
    const blockedByMe = blocks
      .filter((b) => b.blocker_id === this_user_id)
      .map((b) => b.blocked_id);

    // users who blocked me
    const blockedMe = blocks
      .filter((b) => b.blocked_id === this_user_id)
      .map((b) => b.blocker_id);

    // combine both
    const excludedIds = [...blockedByMe, ...blockedMe];

    // filter users
    const filteredUsers = allUsers.filter(
      (user) => user.id !== this_user_id && !excludedIds.includes(user.id)
    );

    const result = filteredUsers.map((user) => ({
      id: user.id,
      username: user.username,
      firstname: user.firstname,
      lastname: user.lastname,
      icon: user.icon,
      age: user.age,
      location: user.location,
      tags: user.tags,
      is_active: user.is_active,
    }));

    res.json(result);
  } catch (err) {
    console.log("Error in GetAllUsers:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const FindUsersByQuery = async (req, res) => {
  try {
    const this_user_id = req.user.id;
    const { query } = req.params;
    const allUsers = (await Models.User.all()).filter(
      (user) => user.id !== this_user_id
    );
    // console.log("All users count: ", allUsers);
    const result = new Map();
    const resultCount = 5;

    const queries = query.split(" ");
    for (const user of allUsers) {
      if (user.username === null) continue;
      const lowerusername = user.username.toLowerCase();
      if (user.lastname === null) continue;
      const lowerlastname = user.lastname.toLowerCase();
      if (user.firstname === null) continue;
      const lowerfirstname = user.firstname.toLowerCase();
      let rate = 0;
      const likedbyme =
        (
          await Models.ProfileLike.filter({
            likerId: this_user_id,
            likedId: user.id,
          })
        ).length > 0;
      const likedme =
        (
          await Models.ProfileLike.filter({
            likerId: user.id,
            likedId: this_user_id,
          })
        ).length > 0;
      if (likedbyme) rate += 3;
      if (likedme) rate += 2;
      for (const [_, query] of queries.entries()) {
        if (lowerfirstname.includes(query.toLowerCase())) {
          const { id, username, firstname, lastname, icon, is_active } = user;
          if (lowerfirstname.startsWith(query.toLowerCase())) rate += 2;
          else rate += 1;
          if (result.has(id)) {
            const oldInfo = result.get(id);

            result.set(id, { ...oldInfo, rate });
          } else
            result.set(id, {
              rate,
              id,
              username,
              firstname,
              lastname,
              icon,
              is_active,
            });
        }
        if (lowerlastname.includes(query.toLowerCase())) {
          const { id, username, firstname, lastname, icon, is_active } = user;
          if (lowerlastname.startsWith(query.toLowerCase())) rate += 2;
          else rate += 1;
          if (result.has(id)) {
            const oldInfo = result.get(id);
            result.set(id, { ...oldInfo, rate });
          } else
            result.set(id, {
              rate,
              id,
              username,
              firstname,
              lastname,
              icon,
              is_active,
            });
        }
        if (lowerusername.includes(query.toLowerCase())) {
          const { id, username, firstname, lastname, icon, is_active } = user;
          if (lowerusername.startsWith(query.toLowerCase())) rate += 2;
          else rate += 1;
          if (result.has(id)) {
            const oldInfo = result.get(id);

            result.set(id, { ...oldInfo, rate });
          } else
            result.set(id, {
              rate,
              id,
              username,
              firstname,
              lastname,
              icon,
              is_active,
            });
        }
      }
    }

    const sortedUsers = [...result.entries()]
      .sort((a, b) => b[1].rate - a[1].rate)
      .map(([id, user]) => ({ id, ...user }));

    const finalUsers = await Promise.all(
      sortedUsers.map(async (user) => {
        const isfriend =
          (
            await Models.ProfileLike.filterOr([
              { likerId: this_user_id, likedId: user.id },
              { likerId: user.id, likedId: this_user_id },
            ])
          ).length >= 2;
        console.log(
          "isfriend status between ",
          this_user_id,
          " and ",
          user.username,
          " : ",
          isfriend
        );
        return {
          ...user,
          isfriend,
        };
      })
    );
    return res.json(finalUsers.slice(0, resultCount));
  } catch (e) {
    console.log("Error: ", e);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const GetUser = async (req, res) => {
  try {
    res.send("GetUser endpoint is under construction");
  } catch (err) {
    res.status(500).send("Server error");
  }
};

export const GetUserById = async (req, res) => {
  try {
    const user = await Models.User.findById(req.params.id);
    const isfriend =
      (
        await Models.ProfileLike.filterOr([
          { likerId: req.user.id, likedId: user.id },
          { likerId: user.id, likedId: req.user.id },
        ])
      ).length >= 2;
    const result = {
      id: user.id,
      username: user.username,
      firstname: user.firstname,
      lastname: user.lastname,
      icon: user.icon,
      peerjsid: user.peerjsid,
      is_active: user.is_active,
      isProfileComplete: user.isprofilecomplete,
      isfriend,
    };
    res.json(result);
  } catch (err) {
    res.status(500).send("Server error");
  }
};

export const SetPeerjsId = async (req, res) => {
  try {
    const this_user_id = req.user.id;
    const { peerjsid } = req.body;
    await Models.User.updateById(this_user_id, { peerjsid });
    res.json({ message: `PeerJS ID set to ${peerjsid}` });
  } catch (err) {
    res.status(500).send("Server error");
  }
};

export const GetMyInfos = async (req, res) => {
  try {
    const this_user_id = req.user.id;
    const user = await Models.User.findById(this_user_id);
    return res.json({ ...user });
  } catch (err) {
    console.error(err);
    return res.status(500).send("Server error");
  }
};

export const GetLikedUsers = async (req, res) => {
  try {
    const this_user_id = req.user.id;

    const likedUsers = await Models.ProfileLike.filter({
      likerId: this_user_id,
    });

    const result = await Promise.all(
      likedUsers.map(async (profilelikemodel) => {
        const likedUser = await Models.User.findById(profilelikemodel.likedid);
        const isfriend =
          (
            await Models.ProfileLike.filter({
              likerId: likedUser.id,
              likedId: this_user_id,
            })
          ).length > 0;
        return {
          id: likedUser.id,
          username: likedUser.username,
          firstname: likedUser.firstname,
          lastname: likedUser.lastname,
          icon: likedUser.icon,
          isfriend,
        };
      })
    );
    res.json(result);
  } catch (err) {
    res.status(500).send("Server error");
  }
};

export const GetLikerUsers = async (req, res) => {
  try {
    const this_user_id = req.user.id;

    const likerUsers = await Models.ProfileLike.filter({
      likedId: this_user_id,
    });

    const result = await Promise.all(
      likerUsers.map(async (profilelikemodel) => {
        const likerUser = await Models.User.findById(profilelikemodel.likerid);

        const ismatched =
          (
            await Models.ProfileLike.filter({
              likerId: this_user_id,
              likedId: likerUser.id,
            })
          ).length > 0;
        // console.log("profile like model: ", profilelikemodel);
        // console.log("Liker user info: ", likerUser);
        // console.log("Is matched info: ", ismatched);
        return {
          id: likerUser.id,
          username: likerUser.username,
          firstname: likerUser.firstname,
          lastname: likerUser.lastname,
          icon: likerUser.icon,
          isfriend: ismatched,
        };
      })
    );
    res.json(result);
  } catch (err) {
    res.status(500).send("Server error");
  }
};
