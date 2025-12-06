const { userFromSession, reqBody } = require("../utils/http");
const {
  FlowConversation,
  sessionFlowConversation,
  deviceSessionFlowConversation,
  deleteFirstChat,
} = require("../controllers/conversation.component");
const { UserSystemPreferenceModel } = require("../model/userPreference");
const { UserModel } = require("../model/User");
const { TextToSpeechService } = require("../controllers/voice.component");
const Filter = require("bad-words");
const { profile } = require("../model/profile");
const { session } = require("../model/session");
const { getClientDetails } = require("../utils/http");
// const { preference } = require("../utils/prisma");
const { preference } = require("../model/preference");
const { Message } = require("../model/message");
const { UserActivity } = require("../model/user-activity");
// cosnt { Filter }

function Talk2Bella(app) {
  if (!app) return;

  app.post("/talk/text", async function (req, res) {
    try {
      const user = await userFromSession(req, res);
      const { question } = await reqBody(req);

      // console.log(question)

      // console.log(user)

      if (!user) {
        return res.status(401).json({
          message: "Unauthorized Access!",
        });
      }

      const { success, preferences } =
        await UserSystemPreferenceModel.getUserPreferences(user.userId);
      const { success: userSuccess, user: userdetails } = await UserModel._get(
        preferences.id
      );

      // console.log({preferences})
      // console.log({userdetails})
      if (success == false) {
        return res.status(404).json({
          message: "No Preference Found for the user",
        });
      }

      const slug = preferences.role;

      // console.log(slug)

      const textResponse = await FlowConversation(question, slug.toLowerCase());
      // console.log(textResponse)
      const tts = new TextToSpeechService({});
      // console.log(preferences.gender.toLowerCase())
      const filepath = await tts.VoiceFileGenerator(
        userdetails.name,
        textResponse,
        preferences.gender.toLowerCase()
      );

      return res.status(200).json({
        success: true,
        textResponse: textResponse,
        audioFile: filepath,
      });
    } catch (error) {
      console.log("Error Occured while talking to the bella", error.message);
      return res.status(500).json({
        message: "Internal Server Errro",
        error: error.message,
      });
    }
  });

  app.post("/talk/session/text", async function (req, res) {
    try {
      const user = await userFromSession(req, res);

      if (!user) {
        return res.status(401).json({
          message: "Unauthorized Access!",
        });
      }

      const { sessionId, message } = await reqBody(req);

      const customFilter = new Filter({ placeHolder: "" });

      let msg = customFilter.clean(message).trim();

      const { success, preferences } =
        await UserSystemPreferenceModel.getUserPreferences(user.userid);
      const { success: userSuccess, user: userdetails } = await UserModel._get(
        user.userid
      );
      console.log({ preferences }, { userdetails });
      if (success == false) {
        return res.status(404).json({
          message: "No Preference Found for the user",
        });
      }

      // if (preferences.icognitoMode) {
      //     let mode = "query";
      // }

      // const slug = preferences.role;

      // console.log({preferences})

      const textResponse = await sessionFlowConversation(sessionId, msg);
      console.log({ textResponse });
      const tts = new TextToSpeechService({});
      // console.log(preferences.gender.toLowerCase())
      const filepath = await tts.VoiceFileGenerator(
        userdetails.name,
        textResponse,
        preferences.gender.toLowerCase()
      );

      return res.status(200).json({
        success: true,
        textResponse: textResponse,
        audioFile: filepath,
      });
    } catch (error) {
      console.log("Error occured while talking to bella", error.message);
      return res.status(500).json({
        message: "Internal Server Error",
        error: error.message,
      });
    }
  });

  app.post("/device/session/text", async function (req, res) {
    try {
      // const user = await userFromSession(req, res);

      // if (!user) {
      //     return res.status(401).json({
      //         message: "Unauthorized Access!"
      //     })
      // }

      const { sessionId, message } = await reqBody(req);

      // const { success, preferences } = await UserSystemPreferenceModel.getUserPreferences(user.userid);
      // const { success: userSuccess, user: userdetails } = await UserModel._get(preferences.id);

      // if (success == false) {
      //     return res.status(404).json({
      //         message: "No Preference Found for the user"
      //     })
      // }

      // const slug = preferences.role;

      // console.log({preferences})

      const textResponse = await deviceSessionFlowConversation(
        sessionId,
        message
      );
      // console.log(textResponse)
      const tts = new TextToSpeechService({});
      // console.log(preferences.gender.toLowerCase())
      const filepath = await tts.DeviceVoiceFileGenerator(
        "DEVICE",
        textResponse,
        "female"
      );

      return res.status(200).json({
        success: true,
        textResponse: textResponse,
        audioFile: filepath,
      });
    } catch (error) {
      console.log("Error occured while talking to bella", error.message);
      return res.status(500).json({
        message: "Internal Server Error",
        error: error.message,
      });
    }
  });

  app.post("/talk/bella", async function (req, res) {
    try {
      const user = await userFromSession(req, res);
      // console.log({user})
      const { ipAddress, deviceType, osInfo } = await getClientDetails(req);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized Access!",
        });
      }

      const { sessionId, message } = await reqBody(req);

      const customFilter = new Filter({ placeHolder: "" });

      let msg = customFilter.clean(message).trim();

      await session.update(sessionId, { ipAddress, deviceType, osInfo });

      // const { success, preferences } = await UserSystemPreferenceModel.getUserPreferences(user.userid);
      // const { success: userSuccess, user: userdetails } = await UserModel._get(user.userid);
      const pref = await preference.get(user.id);
    //   console.log({ pref });
      // console.log({preferences}, {userdetails})
      if (pref.success == false) {
        return res.status(404).json({
          message: "No Preference Found for the user",
        });
      }

      // if (preferences.icognitoMode) {
      //     let mode = "query";
      // }

      // const slug = preferences.role;

      // console.log({preferences})

      const textResponse = await sessionFlowConversation(sessionId, msg);
      const messageCreation = await Message.create({user_id: user.id, prompt: msg, response: textResponse, session_id: sessionId});
      await UserActivity.logUserActivity(user.id, "message_sent");
      console.log({ textResponse });
      const tts = new TextToSpeechService({});
      // console.log(preferences.gender.toLowerCase())
      const filepath = await tts.VoiceFileGenerator(
        user.name,
        textResponse,
        pref.preference.voice.toLowerCase()
      );

      return res.status(200).json({
        success: true,
        textResponse: textResponse,
        audioFile: filepath,
      });
    } catch (error) {
      console.log("Error occured while talking to bella", error.message);
      return res.status(500).json({
        message: "Internal Server Error",
        error: error.message,
      });
    }
  });

  app.post("/talk/giveupdate", async function (req, res) {
    try {
      const user = await userFromSession(req, res);
      const { sessionId, message } = await reqBody(req);
      const textResponse = await sessionFlowConversation(sessionId, message);
      // await deleteFirstChat(sessionId);
      if (textResponse == null) {
        return res.status(404).json({
          message: "No Response Found for the user",
        });
      }
      return res.status(200).json({
        success: true,
        textResponse: textResponse,
      });
    } catch (error) {
      console.log("Error Occured While giving update", error.message);
      return res.status(500).json({
        message: "Internal Server Error",
        error: error.message,
      });
    }
  });

  app.post("/talk/bella-data", async function (req, res) {
    try {
      const user = await userFromSession(req, res);
      if (!user) {
        return res.status(401).json({
          message: "Unauthorized Access!",
        });
      }

      const { ipAddress, deviceType, osInfo } = await getClientDetails(req);
      console.log({ ipAddress, deviceType, osInfo });

      const { sessionId, message } = await reqBody(req);

      const customFilter = new Filter({ placeHolder: "" });
      let msg = customFilter.clean(message).trim();

      const { success, preference: pref } = await preference.getbyId(user.id);

      console.log({ pref });

      // Process the message
      const textResponse = await sessionFlowConversation(sessionId, msg);
      console.log({ textResponse });

      // Generate voice file
      const tts = new TextToSpeechService({});
      const filepath = await tts.VoiceFileGenerator(
        user.name,
        textResponse,
        pref.voice.toLowerCase()
      );

      // Save session details (if required by schema)
      const sessionCreation = await session.create(
        user.id,

        ipAddress,
        deviceType,
        osInfo
      );

      if (!sessionCreation.success) {
        return res.status(500).json({
          message: "Failed to create session",
          error: sessionCreation.error,
        });
      }

      return res.status(200).json({
        success: true,
        textResponse: textResponse,
        audioFile: filepath,
      });
    } catch (error) {
      console.error("Error occurred while talking to Bella", error.message);
      return res.status(500).json({
        message: "Internal Server Error",
        error: error.message,
      });
    }
  });
}

module.exports = {
  Talk2Bella,
};
