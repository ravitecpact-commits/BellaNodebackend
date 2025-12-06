const prisma = require('../utils/prisma');
const { ChatSession } = require('./chat-session');
const { Streak } = require('./streak');

const Message = {
  create: async function ({ user_id, prompt, response, session_id }) {
    try {
      // chat session logic
      const checkShouldCreateNewChatSession = await ChatSession.shouldCreateNewChatSession({ session_id });
      if(!checkShouldCreateNewChatSession.success) return {success: false, error: checkShouldCreateNewChatSession.error}

      const chat_session_id = checkShouldCreateNewChatSession.chat_session_id;

      //streak logic
      const checkStreak = await Streak.shouldCreateNewStreak({ user_id });

      if(!checkStreak.success) return {success: false, error: checkStreak.error}

      const newMessage = await prisma.message.create({
        data: {
          prompt,
          response,
          session_id,
          chat_session_id,
        },
      });

      if (!newMessage) {
        return { success: false, message: 'Failed to create message' };
      }
      return { success: true, message: 'Message created successfully', message: newMessage };
    } catch (error) {
      console.log('Error occurred while creating message', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  },
};

module.exports = { Message };
