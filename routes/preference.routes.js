const { preference } = require("../model/preference");
const { UserActivity } = require("../model/user-activity");
const { userFromSession, reqBody } = require("../utils/http");

function Preference(app) {
  if (!app) return;

  app.get("/preference", async (req, res) => {
    try {
      const user = await userFromSession(req, res);
      // console.log(user.user)
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized"
        })
      }
      const preferences = await preference.get(user.id);
      
      res.status(200).json({ success: true, data: preferences });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });


  app.put('/preference/update', async (req, res) => {
    try {
      const user = await userFromSession(req, res);
      if (!user ) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized"
          })
          }
      const updates = await reqBody(req);
      const updated = await preference.update(user.id, updates);
      if (updated.success == false) {
        return res.status(404).json({
          success: false,
          message: updated.message
        })
      }
      if(updates.hasOwnProperty('voice')) {
        await UserActivity.logUserActivity(user.id, "voice_preference_updated")
      }
      return res.status(200).json({
        success: true,
        message: "Preference updated successfully"
      })


    } catch(error) {
      console.error(error.message);
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: error.message
      })
    }
  })

//   app.post("/use")
}

module.exports = {
  Preference,
};
