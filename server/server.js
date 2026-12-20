const express = require("express");
const { Sequelize, QueryTypes } = require("sequelize");
const path = require("path");
// const fs = require("fs");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
require("dotenv").config();
const sequelize = require("./connection.js");
const User = require("./models/user.js");
const userSettings = require("./models/userSettings.js");
const userProfile = require("./models/userProfile.js");
const SpotlightLesson = require("./models/spotlightLesson.js");
const Follows = require("./models/follows.js");
const Roles = require("./models/roles.js");

//creates a signed cookie that prevents client-side tampering; if the value is changed, the server will detect the signature mismatch and reject it.
const cookieParser = require("cookie-parser");
const app = express();
const PORT = process.env.PORT; // Define a port number
//const menuItems = require("./models/menuItem.js");
const Posts = require("./models/posts.js");
// var refreshTokensArr = getRefreshTokens();
//const userRoutes = require("./routes/userRoutes.js");
const cors = require("cors");

const Projects = require("./models/projects.js");
// const menuItems = require("./public/models/menuItems.js");
// const {
//   attribute,
// } = require("@sequelize/core/_non-semver-use-at-your-own-risk_/expression-builders/attribute.js");

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cookieParser());

//app.use("/api", userRoutes);
function generateToken(user, res) {
  var payload = user.dataValues;
  console.log(payload, " user in generate token ");

  const token = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7m",
  });

  res.cookie("jwt", token, {
    httpOnly: true, // ensure users browser or others cant use javascript to access it
    secure: true,
    sameSite: "strict", // stops browsers from sending cross browser cookie to prevent attack
    maxAge: 2 * 60 * 60 * 1000, //420000,
  });
  return token;
}

function authenticateToken(req, res, next) {
  //console.log(req.headers);
  try {
    //console.log(req.query, "#####");
    const authHeader = req.headers["cookie"];
    const token = authHeader && authHeader.split("jwt=")[1];

    if (!token) {
      return res.status(401).json({ message: "No token found." }); //do not have token and not authorized
    }

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, user) => {
      try {
        const currentUser = await User.findOne({
          where: { username: user.username },
        });

        if (err || !currentUser) {
          //attempt to give user refresh token TBD

          if (err?.name === "TokenExpiredError") {
            console.log("expired");
            // const response = await fetch("http://localhost:3000/api/token", {
            //   method: "GET",
            //   headers: { "Content-Type": "application/json" },
            //   body: { token: user.token },
            // });

            // const newToken = await response.json();
            // //res.json(data); // Send data back to the client
            // console.log(newToken, " newToken");
          }

          return res.status(403).json({ message: " Token has expired." }); // have token but expired
        }

        res.set(
          "Cache-Control",
          "no-store, no-cache, must-revalidate, proxy-revalidate",
        );
        res.set("Pragma", "no-cache");
        res.set("Expires", "0");
        res.set("Surrogate-Control", "no-store");
        req.user = user;
        next();
      } catch (error) {
        console.error("Error occurred while verifying token:", error);
        res.status(401).send("Authentication failure", error);
      }
    });
  } catch (error) {
    console.log("Error: ", error);
    res.status(401).send("Authentication failure", error);
  }
}

async function getSearchableUsers() {
  try {
    // const trimmedAttributes = Object.keys(User.rawAttributes).map((col) => [
    //   sequelize.fn("TRIM", sequelize.col(col)),
    //   col,
    // ]);
    const users = await User.findAll({
      attributes: { exclude: ["password", "race_ethnicity"] },
      include: [
        {
          model: userSettings,

          where: {
            allow_search: true,
          },
          attributes: {
            exclude: [
              "sys_id",
              "allow_nominations",
              "allow_like_followers_alerts",
              "allow_post_replies_alerts",
              "allow_weekly_changes_alerts",
              "show_location",
              "show_likes",
            ],
          },
        },
        {
          model: userProfile,
          attributes: { exclude: ["sys_id", "createdAt", "updatedAt"] },
        },
      ],
      raw: true,
    });

    const updatedUsers = Promise.all(
      users.map(async (user) => {
        const roleId = user["user_profile.role"];
        const role = await Roles.findOne({
          where: { sys_id: roleId },
          raw: true,
        });

        return {
          ...user,
          role: role?.title || null,
        };
      }),
    );

    return updatedUsers;
  } catch (error) {
    console.log("Error fetching searchable users. Error: ", error);
    throw new Error("Failed to fetch searchable users.");
  }
}

app.get("/api/validateToken", authenticateToken, async (req, res) => {
  try {
    res.status(200).json(true);
  } catch (error) {
    console.log("Error: ", error);
    return res
      .status(500)
      .send("Error attempting to validate user token. Error: ", error);
  }
});

app.post("/api/signup", async (req, res) => {
  try {
    //console.log("### ", req.body);

    const newUser = await User.create(req.body, {
      include: [userSettings],
      include: [userProfile],
    });
    const token = generateToken(newUser, res);
    newUser.token = token;
    //const refreshToken = jwt.sign(newUser, process.env.REFRESH_TOKEN_SECRET);
    //refreshTokensArr.push(refreshToken);

    res.status(201).json(newUser);
  } catch (error) {
    console.log("Error: ", error);

    if (
      error?.name === "SequelizeUniqueConstraintError" &&
      error?.errors[0].message === "UQ_Users_username must be unique"
    ) {
      return res.status(409).send("Username is already taken.");
    } else if (
      error?.name === "SequelizeUniqueConstraintError" &&
      error?.errors[0].message === "UQ_email must be unique"
    ) {
      return res.status(409).send("Email is already taken.");
    } else {
      return res
        .status(500)
        .send("Your profile cannot be created at this time.");
    }
  }
});

app.post("/api/login", async (req, res) => {
  //console.log("### body", req.body);

  try {
    const foundUser = await User.findOne({
      where: { username: req.body.username },
      attributes: { include: ["password"] },
    });

    if (!foundUser) {
      return res
        .status(400)
        .json({ message: "Incorrect username or password." });
    }

    if (await bcrypt.compare(req.body.password, foundUser.password)) {
      const token = generateToken(foundUser, res);

      console.log(foundUser.dataValues, " foundUser");

      var userObj = foundUser.dataValues;
      // userObj.token = token;
      delete userObj["password"];
      //console.log(userObj, " userObj");
      // const refreshToken = jwt.sign(
      //   foundUser,
      //   process.env.REFRESH_TOKEN_SECRET,
      // );

      //refreshTokensArr.push(refreshToken);

      return res.status(200).json({ user: userObj, token: token });
    } else {
      return res.status(401).json({ message: "Invalid username or password" });
    }
  } catch (error) {
    console.log("Error: ", error);
    return res.status(500).json({ error: error.message });
  }
});

app.post("/api/logOut", async (req, res) => {
  try {
    //remove refreshToken
    //console.log(refreshTokensArr, " refreshTokensArr ");
    //refreshTokensArr = refreshTokensArr.filter(token !== req.body.token);

    res.cookie("jwt", "", {
      httpOnly: true,
      expires: new Date(0), // expire the cookie immediately/current time
      sameSite: "strict",
    });

    return res.status(200).json({
      status: "success",
      message: "SuccessfullyLoggedOut",
    });
  } catch (error) {
    console.log("Error: ", error);
    return res.status(500).send();
  }
});

app.get("/api/getUserData", authenticateToken, (req, res) => {
  User.findOne({
    where: { username: req.user.username.trim() },
    include: [
      {
        model: userSettings,
        attributes: { exclude: ["sys_id"] },
      },
      {
        model: userProfile,
        attributes: { exclude: ["sys_id", "createdAt", "updatedAt"] },
      },
      // {
      //   model: User,
      //   as: "Followers",
      //   attributes: ["id", "username", "firstname", "lastname"],
      //   through: { attributes: [] },
      // },
      // {
      //   model: User,
      //   as: "Following",
      //   attributes: ["id", "username", "firstname", "lastname"],
      //   through: { attributes: [] },
      // },
    ],
    raw: true,
    nest: true,
    trim: true,
  })
    .then(async (user) => {
      //user.followers = [];
      //user.following = [];

      const userRole = await Roles.findOne({
        where: { sys_id: user.user_profile.role },
        raw: true,
      });

      if (userRole) {
        user.user_profile.role = userRole.title;
      }

      // const followers = await follows.findAll({
      //   attributes: ["follower_id", "firstname", "lastname", "username"],
      //   where: {
      //     following_id: user.id,
      //   },
      //   raw: true,
      // });

      const followers = await sequelize.query(
        `SELECT u.firstname, u.lastname, u.username, u.id AS follower_id 
         FROM follows f
         JOIN users u ON f.follower_id = u.id 
         WHERE f.following_id = ${user.id}`,
        {
          type: QueryTypes.SELECT,
        },
      );

      const following = await sequelize.query(
        `SELECT u.firstname, u.lastname, u.username,  u.id AS following_id 
         FROM follows f
         JOIN users u ON f.following_id = u.id 
         WHERE f.follower_id = ${user.id}`,
        {
          type: QueryTypes.SELECT,
        },
      );

      const projects = await Projects.findAll({
        attributes: [
          "sys_id",
          "title",
          "description",
          "link",
          "projectImage",
          "votes",
        ],
        where: {
          user: user.id,
        },
        raw: true,
      });

      user.followers = followers;
      user.following = following;
      user.projects = projects;

      //console.log(followers, " followers");
      //console.log(following, " following");

      res.json(user);
    })
    .catch((err) => {
      console.log("Error fetching user profile data. Error: ", err);
      res.status(500).json({ error: "Failed to fetch userdata" });
    });
});

app.get("/api/getRoles", authenticateToken, async (req, res) => {
  try {
    const roles = await Promise.all([
      Roles.findAll({
        where: { isActive: true },
        attributes: { exclude: ["sys_id"] },
        raw: true,
      }),
    ]);

    res.json(roles);
  } catch (error) {
    console.log("Error fetching application roles. Error: ", error);
    res.status(500).json({ error: "Failed to fetch roles" });
  }
});

app.post("/api/updateUserData", authenticateToken, async (req, res) => {
  try {
    console.log(req.body, "## BODY");
    //console.log(req.user, "## USER");

    userTableData = req.body.userDataInfo ?? [];
    userProfileTableData = req.body.userProfileInfo ?? [];
    userSettingsTableData = req.body.userSettingInfo ?? [];

    console.log(userTableData, " userTableData");
    console.log(userProfileTableData, " userProfileTableData");
    console.log(userSettingsTableData, " userSettingsTableData");

    //return;

    // 1. Start a managed transaction
    const result = await sequelize.transaction(async (t) => {
      // 2. Update the main User table
      await User.update(userTableData, {
        where: { id: req.user.id },
        individualHooks: true,
        transaction: t,
      });

      // 3. Update the associated UserProfile table
      // (Assumes a foreign key relationship like user_id or userProfile primary key matching userId)
      await userProfile.update(userProfileTableData, {
        where: { userId: req.user.id },
        transaction: t,
      });

      await userSettings.update(userSettingsTableData, {
        where: { userId: req.user.id },
        transaction: t,
      });

      return {
        success: true,
        message: "User and associated tables were updated successfully.",
        //data: { user, profile },
      };
    });

    //return result;

    return res.status(201).json(result);
  } catch (error) {
    console.log("Error updating user data. Error: ", error);
    res.status(400).json({ error: "Error updating user data." });
  }
});

app.get("/api/getHomeData", authenticateToken, async (req, res) => {
  try {
    const [lessons, topDevs] = await Promise.all([
      SpotlightLesson.findAll({ where: { active: true }, raw: true }),
      sequelize.query(
        `
        SELECT u.id, u.username, u.firstname, u.lastname, u.email, u.top_developer, wd.votes
        FROM Users u
        LEFT JOIN weeklyTopDevelopers wd ON u.id = wd.userId
        WHERE top_developer = 1
        ORDER BY votes DESC;`,
        { type: QueryTypes.SELECT },
      ),
    ]);

    res.json({
      lessons,
      topDevs,
    });
  } catch (error) {
    console.log("Error querying SpotlightLesson. Error: ", error);
    res.status(500).json({ error: "Failed to fetch home data" });
  }

  // SpotlightLesson.findAll({ where: { active: true }, raw: true })
  //   .then((lessons) => res.json(lessons))
  //   .catch((err) => {
  //     console.log("Error querying SpotlightLesson. Error: ", err);
  //   });
});

app.get("/api/getDefaultTheme", async (req, res) => {
  try {
    const defaultTheme = {};
    const queryData = await sequelize.query(
      `
     SELECT style, options FROM themes WHERE [default] = 1
    `,
      { plain: true },
    );

    defaultTheme.style = queryData.style;
    defaultTheme.options = {
      ...JSON.parse(queryData.options),
      color: Number(JSON.parse(queryData.options).color),
      color1: Number(JSON.parse(queryData.options)?.color1),
      color2: Number(JSON.parse(queryData.options)?.color2),
      backgroundColor: Number(JSON.parse(queryData.options)?.backgroundColor),
      activeColor: Number(JSON.parse(queryData.options)?.activeColor),
    };

    res.json(defaultTheme);
  } catch (error) {
    console.log("Error: ", error);
    return res.status(500).json({ error: "Theme not found" });
  }
});

app.get("/api/getNetWorkData", authenticateToken, async (req, res) => {
  try {
    const searchableUsers = await getSearchableUsers();
    // const hubbies = await Follows.findAll({
    //   attributes: ["follower_id", "firstname", "lastname", "username"],
    //   where: {
    //     following_id: req.user.id,
    //   },
    //   raw: true,
    // });

    const hubbies = await sequelize.query(
      `SELECT u.firstname, u.lastname, u.username,  u.id AS following_id 
         FROM follows f
         JOIN users u ON f.following_id = u.id 
         WHERE f.follower_id = ${req.user.id}`,
      {
        type: QueryTypes.SELECT,
      },
    );

    var data = {};
    data.searchableUsers = searchableUsers;
    data.hubbies = hubbies;
    res.json(data);
  } catch (error) {
    console.log("Error fetching all network data. Error: ", error);
    res.status(500).json({ error: "Failed to fetch network data." });
  }
});

app.get("/api/getUserPosts", authenticateToken, async (req, res) => {
  Posts.findAll({
    where: { user: req.user.id, replyToId: null },
    order: [["createdAt", "DESC"]],
    raw: true,
  })
    .then(async (posts) => res.status(200).json(posts))
    .catch((error) => {
      console.log("Error fetching all user posts. Error: ", error);
      res.status(400).json({ error: "Error getting user posts" });
    });
});

app.get("/api/getHubbiesPosts", authenticateToken, async (req, res) => {
  const hubbiesArr = JSON.parse(req.query.hubbies);
  const followingIds = hubbiesArr.map((h) => h.following_id);

  Posts.findAll({
    where: { user: followingIds },
    include: [
      {
        model: Posts,
        as: "replies",
      },
    ],
    order: [["createdAt", "DESC"]],
    // raw: true,
    // nest: true,
  })
    .then(async (posts) => {
      const plainPosts = posts.map((post) => post.get({ plain: true }));

      res.status(200).json(plainPosts);
    })
    .catch((error) => {
      console.log("Error fetching user friends. Error: ", error);
      res.status(400).json({ error: "Error getting friends posts" });
    });
});

app.post("/api/post", authenticateToken, async (req, res) => {
  try {
    const post = await Posts.create({
      user: req.user.id,
      post: req.body.post,
      replyToId: req.body.replyToId || null,
    });
    res.status(201).json(post);
  } catch (error) {
    console.log("Error creating post record. Error: ", error);
    res.status(400).json({ error: "Error posting post" });
  }
});

app.post("/api/follow", authenticateToken, async (req, res) => {
  try {
    await Follows.create({
      follower_id: req.body.follower,
      following_id: req.user.id,
    });
    res
      .status(201)
      .json({ message: "You have successfully followed  this user." });
  } catch (error) {
    console.log("Error attempting to follow. Error: ", error);
    res.status(400).json({ error: "Error following user" });
  }
});

app.delete("/api/unfollow", authenticateToken, async (req, res) => {
  try {
    await Follows.destroy({
      where: { follower_id: req.body.follower, following_id: req.user.id },
    });
    res
      .status(200)
      .json({ message: "You have successfully unfollowed this user." });
  } catch (error) {
    console.log("Error attempting to unfollow user. Error: ", error);
    res.status(400).json({ error: "Error unfollowing user" });
  }
});

app.delete("/api/deletePost/:id", authenticateToken, async (req, res) => {
  try {
    await Posts.destroy({ where: { id: req.params.id } });
    res
      .status(200)
      .json({ message: "Your post has successfully been deleted." });
  } catch (error) {
    console.log("Error deleting post record. Error: ", error);
    res.status(400).json({ error: "Error deleting post" });
  }
});

app.get("/api/getUserSettings", (req, res) => {
  userSettings
    .findAll({ attributes: { exclude: ["password"] }, raw: true })
    .then((users) => res.json(users))
    .catch((err) => {
      console.log("Error fetching all users. Error: ", error);
    });
});

sequelize.sync({ force: false }).then(async () => {
  try {
    await sequelize.authenticate();

    // Start the server
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
});
