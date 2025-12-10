// const prisma = require("../utils/prisma");

// const bcrypt = require("bcryptjs");

// const profile = {
//   // create: async function (name, email, gender, dob, password) {
//   //   try {
//   //     const hashedPassword = await bcrypt.hash(password, 10);
//   //     const user = await prisma.profile.create({
//   //       data: {
//   //         name: name,
//   //         email: email,
//   //         password: hashedPassword,
//   //         gender: gender,
//   //         dob: dob,
//   //       },
//   //     });

//   //     if (!user) {
//   //       return { success: false, message: "Failed to create user" };
//   //     }
//   //     return { success: true, message: "User created successfully", user };
//   //   } catch (error) {
//   //     console.log("Error occred in the Profile Creating", error.message);
//   //     return {
//   //       success: false,
//   //       error: error.message,
//   //     };
//   //   }
//   // },
//   create: async function (name, email, gender, dob, password) {
//     try {
//       // Hash the password before saving
//       const hashedPassword = await bcrypt.hash(password, 10);
  
//       // Create the user in the database
//       const user = await prisma.profile.create({
//         data: {
//           name: name,
//           email: email,
//           password: hashedPassword,
//           gender: gender,
//           dob: dob,
//         },
//       });
  
//       // Return success response
//       return { success: true, message: "User created successfully", user };
//     } catch (error) {
//       // Check for specific errors like unique constraint violations
//       if (error.code === 'P2002') { // Prisma error code for unique constraint
//         return { success: false, message: "Email already exists" };
//       }
  
//       console.error("Error occurred in profile creation:", error.message);
  
//       // Return generic error response
//       return {
//         success: false,
//         message: "An error occurred while creating the user",
//         error: error.message,
//       };
//     }
//   },
  
//   createNonPassword: async function (name, email, gender, dob) {
//     try {
//       const user = await prisma.profile.create({
//         data: {
//           name: name,
//           email: email,
//           gender: gender,
//           dob: dob,
//         },
//       });
//       if (!user) {
//         return { success: false, message: "Failed to create user" };
//       }
//       return { success: true, message: "User created successfully", user };
//     } catch (error) {
//       console.log("Error occred in the Profile Creating", error.message);
//       return {
//         success: false,
//         error: error.message,
//       };
//     }
//   },

//   get: async function (id) {
//     try {
//       const user = await prisma.profile.findUnique({
//         where: {
//           id: id,
//         },
//       });
//       if (!user) {
//         return { success: 400, message: "User not found" };
//       }
//       return { success: 200, user: user };
//     } catch (error) {
//       console.log("Error occred in the Profile Getting", error.message);
//       return {
//         success: false,
//         error: error.message,
//       };
//     }
//   },
//   getbyemail: async function (email) {
//     try {
//       const user = await prisma.profile.findUnique({
//         where: {
//           email: email,
//         },
//       });
//       if (!user) {
//         return { success: false, message: "User not found" };
//       }
//       return { success: true, user };
//     } catch (error) {
//       console.log("Error occred in the Profile Getting", error.message);
//       return {
//         success: false,
//         error: error.message,
//       };
//     }
//   },
//   update: async function (updates = {}, id) {
//     try {
//       const user = await prisma.profile.update({
//         where: {
//           id: id,
//         },
//         data: updates,
//       });
//       if (!user) {
//         return { success: false, message: "User not found" };
//       }
//       return { success: true, message: "User updated successfully" };
//     } catch (error) {
//       console.log("Error Occured While Updating Profile", error.message);
//       return { success: false, message: error.message };
//     }
//   },
//   login: async function (email, password) {
//     try {
//       const user = await prisma.profile.findUnique({
//         where: {
//           email: email,
//         },
//       });
  
//       if (!user) {
//         return { success: false, message: "User not found" };
//       }

//       console.log(password, user.password)
  
//       const isPasswordValid = await bcrypt.compare(password, user.password);
//       console.log(isPasswordValid)
//       if (!isPasswordValid) {
//         return { success: false, message: "Invalid Password" };
//       }
  
//       return { success: true, message: "Successfully logged in", user: user };
//     } catch (error) {
//       console.error("Error occurred while logging in:", error.message);
//       return { success: false, message: "An error occurred. Please try again later." };
//     }
//   },
  
//   // login: async function (email, password) {
//   //   try {
//   //     const user = await prisma.profile.findUnique({
//   //       where: {
//   //         email: email,
//   //       },
//   //     });
//   //     if (!user) {
//   //       return { success: false, message: "User not found" };
//   //     }
//   //     console.log(user);
//   //     bcrypt.compare(password, user.password, function (error, res) {
//   //       if (error) {
//   //         return { success: false, message: "Invalid Password" };
//   //       }
//   //       return { success: true, message: "Succesfully logined", user: user };
//   //     });
//   //     // console.log(hashedPassword)
//   //   } catch (error) {
//   //     console.log("Error Occured While Logging In", error.message);
//   //     return { success: false, message: error.message };
//   //   }
//   // },
// };

// module.exports = {
//   profile,
// };



// Prisma and utility imports
const prisma = require("../utils/prisma");
const bcrypt = require("bcryptjs");

const profile = {
  async create(name, email, gender, dob, password) {
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await prisma.profile.create({
        data: {
          name,
          email,
          password: hashedPassword,
          gender,
          dob,
        },
      });
      delete user.password;
      return { success: true, message: "User created successfully", user };
    } catch (error) {
      if (error.code === "P2002") {
        return { success: false, message: "Email already exists" };
      }
      console.error("Error occurred in profile creation:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async createNonPassword(name, email, gender, dob) {
    try {
      const user = await prisma.profile.create({
        data: { name, email, gender, dob },
      });
      delete user.password;
      return { success: true, message: "User created successfully", user };
    } catch (error) {
      console.error("Error occurred in profile creation:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async get(id) {
    try {
      const user = await prisma.profile.findUnique({ where: { id } });
      if (!user) {
        return { success: false, message: "User not found" };
      }
      return { success: true, user };
    } catch (error) {
      console.error("Error occurred in profile retrieval:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async getByEmail(email) {
    try {
      if (!email) {
        return { success: false, message: "Email is required" };
      }

      // Normalize email (trim and lowercase)
      const normalizedEmail = email.trim().toLowerCase();
      
      console.log("[getByEmail] Searching for email in Profile table (bellapro database):", normalizedEmail);
      console.log("[getByEmail] Database:", process.env.DATABASE_URL?.split('/').pop()?.split('?')[0] || "bellapro");
      console.log("[getByEmail] Table: Profile");
      console.log("[getByEmail] Column: email");
      
      // Query Profile table in bellapro database - verify email column
      // This explicitly queries: SELECT * FROM "Profile" WHERE email = ?
      let user = await prisma.profile.findUnique({ 
        where: { email: normalizedEmail } 
      });
      
      console.log("[getByEmail] Query result from Profile table:", user ? "User found" : "User not found");
      
      // If not found, try with original email (case-sensitive)
      if (!user) {
        const originalEmail = email.trim();
        if (originalEmail !== normalizedEmail) {
          console.log("[getByEmail] Trying original email format:", originalEmail);
          user = await prisma.profile.findUnique({ 
            where: { email: originalEmail } 
          });
        }
      }
      
      // If still not found, try case-insensitive search using raw query
      // Explicitly querying Profile table's email column in bellapro database
      if (!user) {
        console.log("[getByEmail] Trying case-insensitive search in Profile table...");
        console.log("[getByEmail] Raw SQL: SELECT * FROM \"Profile\" WHERE LOWER(email) = LOWER(?)");
        const users = await prisma.$queryRaw`
          SELECT * FROM "Profile" WHERE LOWER(email) = LOWER(${normalizedEmail}) LIMIT 1
        `;
        user = users.length > 0 ? users[0] : null;
        console.log("[getByEmail] Case-insensitive search result:", user ? "User found" : "User not found");
      }
      
      if (!user) {
        console.log("[getByEmail] Email verification failed - Email does not exist in Profile table");
        console.log("[getByEmail] Database: bellapro, Table: Profile, Column: email");
        console.log("[getByEmail] Searched email:", normalizedEmail);
        // Debug: List all emails in database (for troubleshooting)
        try {
          const allUsers = await prisma.profile.findMany({
            select: { email: true, id: true },
            take: 10
          });
          console.log("[getByEmail] Sample emails in Profile table:", allUsers.map(u => u.email));
        } catch (debugError) {
          console.log("[getByEmail] Could not fetch sample emails:", debugError.message);
        }
        return { 
          success: false, 
          emailExists: false, // Explicitly return false
          message: "Email not found in Profile table" 
        };
      }
      
      console.log("[getByEmail] Email verification successful - Email exists in Profile table");
      console.log("[getByEmail] Database: bellapro, Table: Profile, Column: email");
      console.log("[getByEmail] User found:", { 
        id: user.id, 
        email: user.email, 
        name: user.name 
      });
      return { 
        success: true, 
        emailExists: true, // Explicitly return true
        user 
      };
    } catch (error) {
      console.error("[getByEmail] Error occurred:", error.message);
      console.error("[getByEmail] Error code:", error.code);
      console.error("[getByEmail] Error stack:", error.stack);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async update(id, updates) {
    try {
      const user = await prisma.profile.update({ where: { id }, data: updates });
      return { success: true, message: "User updated successfully", user };
    } catch (error) {
      console.error("Error occurred while updating profile:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async login(email, password) {
    try {
      const user = await prisma.profile.findUnique({ where: { email } });
      if (!user) {
        return { success: false, message: "User not found" };
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return { success: false, message: "Invalid password" };
      }

      delete user.password;

      return { success: true, message: "Login successful", user };
    } catch (error) {
      console.error("Error occurred during login:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },
};

module.exports = { profile };
