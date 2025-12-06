const prisma = require("../../../utils/prisma");

class BehaviourAnalyticsRepository {
  async getBehaviouralAnalytics(dateRange, messageThreshold) {
    const idleMessagesRate = await this.getIdleMessageRate(dateRange);
    const userDropOffRate = await this.getUserDropOffRate(
      dateRange,
      messageThreshold
    );
    const sessionStartTimes = await this.getSessionStartTimes(dateRange);
    const deviceTypeBreakdown = await this.getDeviceTypeBreakdown(dateRange);

    return {
      idleMessagesRate,
      userDropOff: userDropOffRate,
      deviceTypeBreakdown,
      sessionStartTimes,
    };
  }

  async getIdleMessageRate(dateRange) {
    const profilesWithCount = await prisma.profile.findMany({
      where: { createdAt: dateRange.getDateFilter() },
      select: {
        _count: {
          select: {
            messages: true,
          },
        },
      },
    });

    const idleMessages = profilesWithCount.reduce((acc, profile) => {
      if (profile._count.messages === 1) acc++;
      return acc;
    }, 0);

    const idleMessagesRate = (idleMessages * 100) / profilesWithCount.length;

    return idleMessagesRate.toFixed(2);
  }

  async getUserDropOffRate(dateRange, messageThreshold = 3) {
    const usersWithMessageCount = await prisma.profile.findMany({
      where: { createdAt: dateRange.getDateFilter() },
      select: {
        _count: {
          select: {
            messages: true,
          },
        },
      },
    });

    const usersWithThreshouldMessages = usersWithMessageCount.reduce(
      (acc, user) => {
        if (user._count.messages <= messageThreshold) acc++;
        return acc;
      },
      0
    );

    const dropOffRate =
      (usersWithThreshouldMessages * 100) / usersWithMessageCount.length;

    return dropOffRate.toFixed(2);
  }

  async getSessionStartTimes(dateRange) {
    const chatSessions = await prisma.chatSession.findMany({
      where: { start_time: dateRange.getDateFilter() },
      select: { start_time: true },
    });

    const categorizedChatSessions = chatSessions.reduce((acc, chatSession) => {
      const hour = new Date(chatSession.start_time).getHours();
      let timeOfDay = "";

      if (hour >= 5 && hour < 12) timeOfDay = "Morning";
      if (hour >= 12 && hour < 17) timeOfDay = "Afternoon";
      if (hour >= 17 && hour < 22) timeOfDay = "Evening";
      if (hour >= 22 || hour < 5) timeOfDay = "Night";

      if (!acc[timeOfDay]) acc[timeOfDay] = 1;
      else acc[timeOfDay]++;

      return acc;
    }, {});

    const sessionStartTimes = Object.entries(categorizedChatSessions).map(
      ([timeOfDay, count]) => ({
        timeOfDay,
        count,
      })
    );

    return sessionStartTimes;
  }

  async getDeviceTypeBreakdown(dateRange) {
    const deviceTypeBreakdown = await prisma.session.groupBy({
      by: ["deviceType"],
      where: { createdAt: dateRange.getDateFilter() },
      _count: {
        _all: true,
      },
    });
    return deviceTypeBreakdown.map((device) => ({
      deviceType: device.deviceType,
      count: device._count._all,
    }));
  }
}

module.exports = {
  BehaviourAnalyticsRepository,
};
