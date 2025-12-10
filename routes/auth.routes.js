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

  //   LOGIN (Email Only - No Password Required)
  app.post("/auth/login", async function (request, response) {
    try {
      const { email } = await reqBody(request);
      
      // Validate email
      if (!email) {
        return response.status(400).json({
          success: false,
          message: "Email is required",
          error: "EMAIL_REQUIRED",
          shouldShowToast: true, // Frontend can use this to show toast
        });
      }

      // Normalize email (trim and lowercase)
      const normalizedEmail = email.trim().toLowerCase();
      console.log("Login attempt for email:", normalizedEmail);
      console.log("Verifying email against Profile table in bellapro database...");

      // Get user by email from Profile table in bellapro database
      // This explicitly queries the Profile table's email column
      const existingProfile = await profile.getByEmail(normalizedEmail);
      
      console.log("Profile lookup result from Profile table:", {
        success: existingProfile.success,
        hasUser: !!existingProfile.user,
        userId: existingProfile.user?.id,
        email: existingProfile.user?.email,
        database: "bellapro",
        table: "Profile"
      });

      // Check if email exists in Profile table's email column
      // Returns true if email exists, false if not found
      if (!existingProfile.success || !existingProfile.user) {
        console.log("Email verification failed - Email not found in Profile table:", normalizedEmail);
        console.log("Database: bellapro, Table: Profile, Column: email");
        return response.status(404).json({
          success: false,
          emailExists: false, // Explicitly return false for email existence
          message: "User not found. Please sign up to create an account.",
          error: "USER_NOT_FOUND",
          shouldShowToast: true, // Frontend can use this to show toast
        });
      }

      const user = existingProfile.user;

      // Ensure sessionId exists, create one if it doesn't
      let sessionId = user.sessionId;
      if (!sessionId) {
        sessionId = v4();
        await profile.update(user.id, { sessionId });
        console.log("Created new sessionId for user:", user.id);
      }

      // Log user activity
      try {
        if (user.password) {
          await UserActivity.logUserActivity(user.id, "premium_user_login");
        } else {
          await UserActivity.logUserActivity(user.id, "user_login");
        }
      } catch (activityError) {
        console.log("Error logging activity (non-critical):", activityError.message);
        // Continue even if activity logging fails
      }

      // Generate JWT token
      const token = generateJWT(user, "30d");

      console.log("Email verification successful - Email exists in Profile table");
      console.log("Database: bellapro, Table: Profile, Column: email");
      console.log("Login successful for user:", user.id, user.email);

      return response.status(200).json({
        success: true,
        emailExists: true, // Explicitly return true for email existence
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          gender: user.gender,
          dob: user.dob,
          isPremium: user.isPremium,
          tourguide: user.tourguide,
          sessionId: sessionId,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        },
        token,
        sessionId: sessionId,
        redirectUrl: "/home", // Frontend should redirect to this URL
        shouldRedirect: true // Frontend can use this flag to redirect
      });
    } catch (error) {
      console.error("Error occurred during login:", error.message);
      console.error("Error stack:", error.stack);
      return response.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: error.message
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