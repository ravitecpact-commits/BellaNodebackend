const prisma = require("../../../utils/prisma");

class EngagementAnalyticsRepository {
  async getEngagementAnalytics(dateRange, threshold) {
    const messagesPerSession = await this.getAverageMessagesPerSession(
      dateRange
    );
    const longestSession = await this.getLongestSession(dateRange);

    const userReturnRate = await this.getUserReturnRate(dateRange);
    const averageChatsPerDay = await this.getAverageChatsPerDay(dateRange);
    const usersAboveTheshold = await this.getUsersPercentAboveThresholdMessage(
      dateRange,
      threshold
    );

    const { averageChatDuration, averageChatDurationForUsers } =
      await this.getChatDurationData(dateRange);
    const userActivity = await this.getUserActivity(dateRange);

    return {
      messagesPerSession,
      longestSession,
      userReturnRate,
      averageChatsPerDay,
      userActivity,
      usersAboveTheshold,
      averageChatDuration,
      averageChatDurationForUsers,
    };
  }

  async getAverageChatsPerDay(dateRange) {
    const totalChats = await prisma.message.count({
      where: { created_at: dateRange.getDateFilter() },
    });

    let totalDays;

    //manually calculate total days if date range is not provided by first and last message
    if (!dateRange.hasDateRange) {
      const firstMessage = await prisma.message.findMany({
        orderBy: { created_at: "asc" },
        take: 1,
      });
      const lastMessage = await prisma.message.findMany({
        orderBy: { created_at: "desc" },
        take: 1,
      });
      if (firstMessage.length === 0 || lastMessage.length === 0) return "N/A";
      totalDays =
        (lastMessage[0].created_at.getTime() -
          firstMessage[0].created_at.getTime()) /
        (1000 * 60 * 60 * 24);
    } else {
      totalDays = dateRange.getDaysDifference();
    }

    return (totalChats / Math.round(totalDays)).toFixed(2);
  }

  async getAverageMessagesPerSession(dateRange) {
    const messagesPerSession = await prisma.chatSession.aggregate({
      _avg: {
        total_chats: true,
      },
      where: {
        start_time: dateRange.getDateFilter(),
      },
    });

    return Math.round(messagesPerSession._avg.total_chats || 0);
  }

  async getLongestSession(dateRange) {
    const longestSession = await prisma.chatSession.findFirst({
      orderBy: {
        total_chats: "desc",
      },
      where: { start_time: dateRange.getDateFilter() },
      select: {
        total_chats: true,
        start_time: true,
        end_time: true,
      },
    });

    if(!longestSession) return "No Chats";

    return `${longestSession?.total_chats || 0} Chats in ${(
      (longestSession?.end_time?.getTime() -
        longestSession?.start_time?.getTime()) /
      60000
    ).toFixed(2)} Minutes`;
  }

  async getUserReturnRate(dateRange) {
    const userSessions = await this.getSessionGroupedBy(dateRange);

    const returningUsersCount = userSessions.filter(
      (session) => session._count._all > 1
    ).length;
    const totalUsersCount = userSessions.length;

    return totalUsersCount > 0
      ? ((returningUsersCount / totalUsersCount) * 100).toFixed(2)
      : 0;
  }

  async getSessionGroupedBy(dateRange) {
    return prisma.chatSession.groupBy({
      by: ["session_id"],
      where: { start_time: dateRange.getDateFilter() },
      _count: { _all: true },
    });
  }

  async getUsersPercentAboveThresholdMessage(dateRange, threshold = 5) {
    const usersAboveThreshold = await prisma.chatSession.count({
      where: {
        start_time: dateRange.getDateFilter(),
        total_chats: {
          gte: threshold,
        },
      },
    });

    const totalUsers = await prisma.profile.count({
      where: {
        createdAt: dateRange.getDateFilter(),
      },
    });

    return (usersAboveThreshold / totalUsers) * (100).toFixed(2) || 0;
  }

  async getUserActivity(dateRange) {
    return prisma.userActivity
      .groupBy({
        by: ["action"],
        where: { timestamp: dateRange.getDateFilter() },
        _count: {
          _all: true,
        },
      })
      .then((result) => {
        return result.map((item) => {
          return {
            action: item.action.split("_").map((word) => word[0].toUpperCase() + word.slice(1)).join(" "),
            count: item._count._all,
          };
        });
      });
  }

  async getChatDurationData(dateRange) {
    const chatSessions = await prisma.chatSession.findMany({
      where: { start_time: dateRange.getDateFilter() },
      select: {
        start_time: true,
        end_time: true,
      },
    });

    if(chatSessions.length === 0) return { averageChatDuration: 0, averageChatDurationForUsers: 0 };

    const totalDurationInMintes = chatSessions.reduce((acc, session) => {
      const durationInMinutes =
        (session.end_time.getTime() - session.start_time.getTime()) / 60000;
      return acc + durationInMinutes;
    }, 0);

    const totalUsers = await prisma.profile.count({
      where: { createdAt: dateRange.getDateFilter() },
    });

    const averageChatDuration = (
      totalDurationInMintes / chatSessions.length
    ).toFixed(2);
    const averageChatDurationForUsers = (
      totalDurationInMintes / totalUsers
    ).toFixed(2);

    return { averageChatDuration, averageChatDurationForUsers };
  }
}

module.exports = { EngagementAnalyticsRepository };
