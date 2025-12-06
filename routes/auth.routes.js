const { profile } = require("../model/profile");
const { reqBody, generateJWT, userFromSession } = require("../utils/http");
const { preference } = require("../model/preference");
const { session } = require("../model/session");
const { v4 } = require("uuid");
const { verifyAge } = require("../utils/middleware/age-verify");
const bcrypt = require("bcryptjs");
const { UserActivity } = require("../model/user-activity");
const { default: axios } = require("axios");

function Authentication(app) {
  if (!app) return;

  //   VERIFICATION OF WORKING ROUTE
  app.get("/check-auth", async function (request, response) {
    try {
        const user = await userFromSession(request, response)
        if (!user) return response.status(401).json({ 
          success: false,
          message: "Unauthorized",
          authenticated: false,
        });
        // console.log(user)
        const existingProfile =  await profile.getByEmail(user.email)

        // console.log({existingProfile})

        if (!existingProfile.success) {
            return response.status(401).json({
                success: false,
                authenticated: false,
                message: "Profile Doesn't Exist, Please Login"

            })
        }
        
      return response.status(200).json({
        success: true,
        authenticated: true,
        user: user.user
      });
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  });

  //   NON PASSWORD PROFILE
  app.post("/auth/create-profile", async function (request, response) {
    try {
      const { email, name, dob, gender } = await reqBody(request);
      if (!email || !name || !dob || !gender) {
        return response.status(422).json({
          message: "Please fill in all fields",
        });
      }
      const existingProfile = await profile.getByEmail(email);
      console.log({existingProfile})


      // console.log(request.body)
      // console.log()
      if (existingProfile.success == true) {
        if (existingProfile.user.password != null) {
          await UserActivity.logUserActivity(existingProfile.user.id, "premium_user_login");
          return response.status(400).json({
            success: false,
            authenticated: false,
            message: "You Are registered User , Please Login",
            href: "https://be-lla.com/premium/login"
          })
        }
        const token = generateJWT(existingProfile.user, "30d");
        
        await UserActivity.logUserActivity(existingProfile.user.id, "user_login");
        return response.status(200).json({
          success: true,
          message: "Email already exists",
          token: token,
          user: existingProfile.user,
          sessionId: existingProfile.user.sessionId
        });
      }
      

      if(!verifyAge(dob)) return response.status(401).json({
        success: false,
        message: "You must be 18 or older to create an account"
      })

      // const verifyReCaptchaToken = await axios.post("https://www.google.com/recaptcha/api/siteverify",null, {params: {
      //   secret: process.env.RECAPTCHA_SITE_SECRET,
      //   response: recaptchaToken,
      //   remoteip: request.connection.remoteAddress
      // }})

      // if(!verifyReCaptchaToken.data.success) return response.status(401).json({
      //   success: false,
      //   message: "Invalid Recaptcha Token"
      // })

      const user = await profile.createNonPassword(name, email, gender, dob);
      await UserActivity.logUserActivity(user.user.id, "sign_up");
      console.log(user)
      const data = user.user
      const token = generateJWT(info=user.user, "30d");
      const sessionId = v4();
      await profile.update(user.user.id, {sessionId});
      await preference.create(user.user.id)
      await session.create(user.user.id, sessionId,  "", "", "" )
      return response.status(201).json({
        success: true,
        message: "Profile created successfully",
        user: user.user,
        token,
        sessionId,
      });
    } catch (error) {
      return response.status(500).json({
        message: "Internal Server Error",
        error: error.message
      });
    }
  });

  //   PASSWORD PROFILE
  app.post("/auth/signup", async function (request, response) {
    try {
      const { email, password, name, dob, gender } = await reqBody(request);
      if (!email || !password || !name || !dob || !gender) {
        return response.status(422).json({
          message: "Please fill in all fields",
        });
      }

      if(!verifyAge(dob)) return response.status(401).json({
        message: "You must be 18 or older to create an account",
        success: false
      })
      
      const existingProfile = await profile.getByEmail(email);
      if (existingProfile.success == true) {
        if (!existingProfile.user.password) {
          if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            await profile.update(existingProfile.user.id, { password: hashedPassword, isPremium: true  });
            return response.status(200).json({
              success: true,
              message: "Password updated successfully",
              });
          }
          return response.status(400).json({
            success: false,
            message: "You already have a profile, but it is not password protected",
          })
        }
        return response.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }

      const user = await profile.create(name, email, gender, dob, password);
      await UserActivity.logUserActivity(user.user.id, "premium_sign_up");
      const token = generateJWT(info= user.user, "30d");
      const sessionId = v4();
      await profile.update(user.user.id, { sessionId });
      await preference.create(user.user.id)
      await session.create(user.user.id, "", "", "", sessionId)

      return response.status(201).json({
        message: "User created successfully",
        user:user.user,
        token,
        sessionId,
      });
    } catch (error) {
      return response.status(500).json({
        message: "Internal Server Error",
        error: error.message
      });
    }
  });

  //   LOGIN PASSWORD
  app.post("/auth/login", async function (request, response) {
    try {
      const { email, password } = await reqBody(request);
      if (!email || !password) {
        return response.status(400).json({
          message: "Please fill in all fields",
        });
      }
      const user = await profile.login(email, password);
      console.log(user)
      if (user.success == false) {
        return response.status(400).json({
            success: false,
            message: user.message
            });
            }
        
      await UserActivity.logUserActivity(user.user.id, "premium_user_login");
      const token = generateJWT(user.user, "30d");
    //   const sessionId = v4();
    //   const update = await profile.update({ sessionId }, user.user.id);
      return response.status(200).json({
        message: "User logged in successfully",
        user: user.user,
        token,
        sessionId: user.user.sessionId
      });
    } catch (error) {
      return response.status(500).json({
        message: "Internal Server Error",
      });
    }
  });

  app.put('/user/update', async function (request, response) {
    try {
        const user = await userFromSession(request, response);
        console.log(user)
        const updates = await reqBody(request)
        const updation = await profile.update(user.id ,updates)
        if (updation.success == false ) {
            return response.status(400).json({
                success: false,
                message: updation.message
            })
        }
        return response.status(200).json({
            message: "User updated successfully",
            success: true,
            updation
        })
    } catch(error) {
        console.log("Error occured while updating the User", error.message)
        return response.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }

})

}

module.exports ={
    Authentication
}