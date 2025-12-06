const prisma = require("../utils/prisma");

const UserActivity = {
  logUserActivity: async function (user_id, action) {
    try {
      const userActivity = await prisma.userActivity.create({
        data: {
          user_id,
          action,
        },
      });
      return { success: true, userActivity };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
};

module.exports = { UserActivity };
