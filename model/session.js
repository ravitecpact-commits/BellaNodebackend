const prisma = require("../utils/prisma")

const session = {
  async create(userId, sessionId, ipAddress, deviceType, osInfo) {
    try {
      const session = await prisma.session.create({
        data: { userId, sessionId, ipAddress, deviceType, osInfo },
      });
      return { success: true, message: "Session created successfully", session };
    } catch (error) {
      console.error("Error occurred in session creation:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async get(sessionId) {
    try {
      const session = await prisma.session.findUnique({ where: { sessionId } });
      if (!session) {
        return { success: false, message: "Session not found" };
      }
      return { success: true, session };
    } catch (error) {
      console.error("Error occurred in session retrieval:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },
  async update(sessionId, updates={}) {
    try {
      const session = await prisma.session.update({
        where: { sessionId },
        data: updates,
      });
      return { success: true, message: "Session updated successfully", session };
    } catch (error) {
      console.error("Error occurred in session update:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },

  async delete(sessionId) {
    try {
      await prisma.session.delete({ where: { sessionId } });
      return { success: true, message: "Session deleted successfully" };
    } catch (error) {
      console.error("Error occurred in session deletion:", error.message);
      return { success: false, message: "An error occurred", error: error.message };
    }
  },
};


module.exports ={
  session
}