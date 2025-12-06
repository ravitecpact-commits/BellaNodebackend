const { userFromSession, reqBody, generateJWT } = require("../utils/http");
const { UserModel } = require("../model/User");
const { UserSystemPreferenceModel } = require("../model/userPreference");
const { SystemPreferenceModel } = require("../model/System");
const { profile } = require("../model/profile");
const { v4: uuid } = require("uuid");
const { preference } = require("../model/preference")
const { dateString2Date } = require("../utils/normaliser");

function System(app) {
  if (!app) return;

  // Route to verify user session and retrieve user details
  app.get("/auth/verification", async function (req, res) {
    try {
      const user = await userFromSession(req, res);
      // const { success, preference: userPreference } = await preference.getbyId(
      //   user.id
      // );
      if (!user) {
        return res.status(401).json({
          message: "Unauthorized service request",
          reason: "No Auth header passed",
        });
      }

      return res.status(200).json({ user });
    } catch (error) {
      console.log("Error occurred during verification", error.message);
      return res.status(500).json({
        message: "Internal server error",
      });
    }
  });

  // Route to set up a user and system preferences
  app.post("/setup-user", async (req, res) => {
    try {
      const { name, emailid } = await reqBody(req);
      if (!name || !emailid) {
        return res.status(400).json({
          message: "Name or Email ID is missing",
        });
      }
      const { success: isExist, user } = await UserModel.get(emailid);
      //   console.log(isExist, user, message);
      if (isExist) {
        const token = generateJWT(
          { userid: user.userid, name, emailid },
          "30d"
        );

        const { success: isPreferenceExist, systemPreference } =
          await SystemPreferenceModel.get(user.userid);

        return res.status(202).json({
          status: true,
          message: "Emaild Already registered",
          userdetails: user,
          systemPreference,
          token,
          // message,
        });
      }

      const { success, userdetails } = await UserModel.create(name, emailid);
      if (!success) {
        return res.status(500).json({
          status: false,
          message: "User creation failed",
        });
      }

      // Create a default system preference for the user
      const { success: prefSuccess, systemPreference } =
        await SystemPreferenceModel.create(userdetails.id);
      if (!prefSuccess) {
        return res.status(500).json({
          status: false,
          message: "System preference setup failed",
        });
      }

      // Generate JWT token for the user
      // console.log({user});
      const token = generateJWT(
        { userid: userdetails.id, name, emailid },
        "30d"
      );
      return res.status(200).json({
        status: true,
        message: "User created successfully",
        userdetails,
        systemPreference,
        token,
      });
    } catch (error) {
      console.log("Error occurred while setting up user", error.message);
      return res.status(500).json({
        status: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  });

  // Route to create or update system preferences for the user
  app.post("/system/preference", async (req, res) => {
    try {
      const user = await userFromSession(req, res);
      const { systemSetting } = await reqBody(req);

      if (!user) {
        return res.status(401).json({
          message: "Unauthorized access",
        });
      }

      if (!systemSetting) {
        return res.status(400).json({
          message: "No system preference data provided",
        });
      }

      const { success, preferences } =
        await UserSystemPreferenceModel.getUserPreferences(user.userid);
      console.log({ preferences });
      const { updatedPreference } =
        await UserSystemPreferenceModel.updateUserPreference(
          preferences.id,
          systemSetting
        );
      console.log({ updatedPreference });
      if (!success) {
        return res.status(500).json({
          message: "Failed to update system preference",
        });
      }

      return res.status(200).json({
        message: "System preference updated successfully",
        updatedPreference,
      });
    } catch (error) {
      console.log(
        "Error occurred while updating system preference",
        error.message
      );
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  });

  // Route to get user preferences
  app.get("/system/preference", async (req, res) => {
    try {
      const user = await userFromSession(req, res);

      if (!user) {
        return res.status(401).json({
          message: "Unauthorized access",
        });
      }

      const { success, preferences } =
        await UserSystemPreferenceModel.getUserPreferences(user.userid);
      if (!success) {
        return res.status(404).json({
          message: "No preferences found for the user",
        });
      }

      return res.status(200).json({
        preferences,
      });
    } catch (error) {
      console.log(
        "Error occurred while fetching system preferences",
        error.message
      );
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  });

  app.get("/system/preference/available", async (req, res) => {
    const dataset = {
      gender: ["male", "female"],
      role: ["friend", "teacher", "intimate"],
      voiceQuality: ["low", "medium", "high"],
      chatQuality: ["low", "medium", "high"],
    };

    return res.status(200).json({
      dataset,
    });
  });

  // Route to delete user preferences
  app.delete("/system/preference/:id", async (req, res) => {
    try {
      const user = await userFromSession(req, res);
      const { id } = req.params;

      if (!user) {
        return res.status(401).json({
          message: "Unauthorized access",
        });
      }

      const { success, deletedSystemPreference } =
        await SystemPreferenceModel.delete(parseInt(id));
      if (!success) {
        return res.status(500).json({
          message: "Failed to delete system preference",
        });
      }

      return res.status(200).json({
        message: "System preference deleted successfully",
        deletedSystemPreference,
      });
    } catch (error) {
      console.log(
        "Error occurred while deleting system preference",
        error.message
      );
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  });

  app.post("/profile/create", async (req, res) => {
    try {
      const { name, email, gender, dob, password } = await reqBody(req);
      // console.log(req.body)
      if (!name || !email || !gender || !dob || !password) {
        return res.status(400).json({
          message: "Please fill all the fields",
        });
      }

      const { success: checkusersuccess, user: checkalreadyuser } =
        await profile.getByEmail(email);

      if (checkalreadyuser) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }

      const { success, message, user } = await profile.create(
        name,
        email,
        gender,
        dob,
        password
      );
      if (!success) {
        return res.status(400).json({
          success: false,
          message: message,
        });
      }
      const token = generateJWT(
        (info = {
          id: user.id,
          name: name,
          email: email,
        })
      );

      const sessionId = uuid();

      const { success: preferenceSuccess, preference: pref } = await preference.create(user.id, 1, "female" )

      const { success: sessionSuccess, message: sessionMessage } =
        await profile.update(user.id, { sessionId: sessionId });

      if (!sessionSuccess) {
        return res.status(400).json({
          success: false,
          message: sessionMessage,
        });
      }

      return res.status(200).json({
        success: true,
        token: token,
        sessionId: sessionId,
        theme: pref.theme,
        voice: pref.voice
      });
    } catch (error) {
      console.log("Error Occured While Creating Profile", error.message);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  });

  app.post("/profile/login", async (req, res) => {
    try {
      const { email, password } = await reqBody(req);
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: "Email and password are required",
        });
      }


      const { success, message, user } = await profile.login(email, password);
      if (!success) {
        return res.status(400).json({
          success: false,
          message: message,
        });
      }
      const token = generateJWT(
        (info = {
          id: user.id,
          name: user.name,
          email: email,
        })
      );

      const { success: prefSuccess, preference: pref } = await preference.getbyId(
        user.id,
      )
      console.log(pref)
      return res.status(200).json({
        success: true,
        token: token,
        message: "Login Successful",
        sessionId: user.sessionId,
        theme: pref.theme,
        voice: pref.voice,
      });
    } catch (error) {
      console.log("Error Occured while login in the user", error.message);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  });
}

module.exports = {
  System,
};
