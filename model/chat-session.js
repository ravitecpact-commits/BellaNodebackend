const prisma = require('../utils/prisma');

const ChatSession = {
  create: async function (data) {
    try {
      const chatSession = await prisma.chatSession.create({
        data,
      })
      return { success: true, chatSession };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  getLastChatSessionBySessionId: async function ({ session_id }) {
    try {
      const chatSession = await prisma.chatSession.findFirst({
        where: {
          session_id,
        },
        orderBy: {
          start_time: 'desc',
        }
      });
      return { success: true, chatSession };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  shouldCreateNewChatSession: async function ({ session_id }) {
    try {
      const lastChatSession = await this.getLastChatSessionBySessionId({ session_id });
      if (lastChatSession.success && lastChatSession.chatSession === null) {
        const newChatSession = await this.create({ session_id, total_chats: 1 });
        return { success: true, chat_session_id: newChatSession.chatSession.id };
      }

      const lastChatTime = lastChatSession.chatSession.end_time;
      const currentTime = new Date();

      const diff = currentTime.getTime() - lastChatTime.getTime();
      const diffInMinutes = Math.floor(diff / 1000 / 60);

      //check for 30 mins difference between last chat
      if (diffInMinutes > 30) {
        //create a new chat session
        const newChatSession = await this.create({ session_id, total_chats: 1 });
        return { success: true,  chat_session_id: newChatSession.chatSession.id };
      }

      //update the chat session if it is within 30 mins
      await prisma.chatSession.update({
        where: {
          id: lastChatSession.chatSession.id,
        },
        data: {
          total_chats: {
            increment: 1,
          },
        },
      });
      return { success: true,  chat_session_id: lastChatSession.chatSession.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
};

module.exports = { ChatSession };
