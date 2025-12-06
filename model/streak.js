const prisma = require('../utils/prisma');

const Streak = {
  create: async function (user_id) {
    try {
      const newStreak = await prisma.streak.create({
        data: {
          user_id,
          is_active: true,
          streak_count: 1,
          last_chat_time: new Date(),
        },
      });
      if (!newStreak) {
        return { success: false, message: 'Failed to create streak' };
      }
      return { success: true, message: 'Streak created successfully', streak: newStreak };
    } catch (error) {
      console.log('Error occurred while creating streak', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  },
  update: async function (id, updates = {}) {
    try {
      const updatedStreak = await prisma.streak.update({
        where: {
          id: id,
        },
        data: updates,
      });
      if (!updatedStreak) {
        return { success: false, message: 'Failed to update streak' };
      }
      return { success: true, message: 'Streak updated successfully', streak: updatedStreak };
    } catch (error) {
      console.log('Error occurred while updating streak', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  },
  find: async function (id) {
    try {
      const streak = await prisma.streak.findFirst({
        where: {
          id: id,
        },
      });
    } catch (error) {}
  },
  findActiveStreak: async function (user_id) {
    try {
      const streak = await prisma.streak.findFirst({
        where: {
          user_id,
          is_active: true,
        },
      });
      return { success: true, streak };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  shouldCreateNewStreak: async function ({ user_id }) {
    try {
      const currentActiveStreak = await this.findActiveStreak(user_id);
      if (!currentActiveStreak.success) return { success: false, error: currentActiveStreak.error };
  
      const currentTime = new Date();
  
      if (!currentActiveStreak.streak) {
        // No active streak, create a new one
        await this.create(user_id);
        return { success: true };
      }
  
      const lastChatTime = new Date(currentActiveStreak.streak.last_chat_time);
      const timeDifferenceInHours = (currentTime - lastChatTime) / (1000 * 60 * 60);
  
      if (timeDifferenceInHours > 24) {
        // If last chat was more than 24 hours ago, end the current streak and create a new one
        await this.update(currentActiveStreak.streak.id, { is_active: false });
        await this.create(user_id);
        return { success: true };
      }
  
      // Check if the current day is different from the last chat day
      const isNextDay = (date1, date2) => {
        const yesterday = new Date(date2);
        yesterday.setDate(date2.getDate() - 1);
        return date1.toDateString() === yesterday.toDateString();
      };
  
      const shouldIncrementStreak = isNextDay(lastChatTime, currentTime);
      const updatedStreak = { last_chat_time: currentTime };
  
      if (shouldIncrementStreak) {
        updatedStreak.streak_count = { increment: 1 }; // Increment streak count
      }
  
      // Update the active streak with new details
      await this.update(currentActiveStreak.streak.id, updatedStreak);
  
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  
};

module.exports = { Streak };
