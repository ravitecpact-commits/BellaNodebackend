const prisma = require("../utils/prisma")



const preference = {
  async create(userId, theme = 1, voice = "female") {
    try {
      const preference = await prisma.preference.create({
        data: { userId, theme, voice },
      });
      return { success: true, message: "Preferences created successfully", preference };
    } catch (error) {
      console.error("Error occurred in preference creation:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async get(userId) {
    try {
      const preference = await prisma.preference.findUnique({ where: { userId } });
      if (!preference) {
        return { success: false, message: "Preferences not found" };
      }
      return { success: true, preference };
    } catch (error) {
      console.error("Error occurred in preference retrieval:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async update(userId, updates) {
    try {
      const preference = await prisma.preference.update({ where: { userId }, data: updates });
      return { success: true, message: "Preferences updated successfully", preference };
    } catch (error) {
      console.error("Error occurred while updating preferences:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },
};

module.exports ={
  preference
}