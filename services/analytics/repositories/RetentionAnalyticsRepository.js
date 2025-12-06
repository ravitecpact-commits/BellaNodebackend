const { DateRange } = require("../../../utils/dateUtils");
const prisma = require("../../../utils/prisma");

class RetentionAnalyticsRepository {
  async getRetentionAnalytics(dateRange) {
    const { newUsers, returningUsers } = await this.getReturningUsers(
      dateRange
    );

    const averageChatSessionIntervalInMinutes =
      await this.getAverageChatSessionInterval(dateRange);

    const { averageUserLifeSpanInDays } = await this.getAverageUserLifeSpan(
      dateRange
    );

    const { retentionRate } = await this.getUserRetentionRate(dateRange);

    return {
      newUsers,
      returningUsers,
      averageChatSessionIntervalInMinutes,
      averageUserLifeSpanInDays,
      retentionRate,
    };
  }

  /**
   * @param {DateRange} dateRange
   */
  async getReturningUsers(dateRange) {
    const newUsers = await prisma.profile.count({
      where: { createdAt: dateRange.getDateFilter() },
    });

    const returningUsers = await prisma.profile.count({
      where: {
        createdAt: {
          lt: dateRange.hasDateRange ? dateRange.startDate : undefined,
        },
        messages: { some: { created_at: dateRange.getDateFilter() } },
      },
    });

    return {
      newUsers,
      returningUsers: dateRange.hasDateRange ? returningUsers : 0,
    };
  }

  async getAverageChatSessionInterval(dateRange) {
    const chatSessions = await prisma.chatSession.findMany({
      where: { start_time: dateRange.getDateFilter() },
      select: { start_time: true, end_time: true },
    });

    const totalChatSessionInterval = chatSessions.reduce((acc, chatSession) => {
      const interval = chatSession.end_time - chatSession.start_time;
      return acc + interval;
    }, 0);

    const averageChatSessionInterval =
      totalChatSessionInterval / chatSessions.length;

    return (averageChatSessionInterval / 60000).toFixed(2);
  }

  async getAverageUserLifeSpan(dateRange) {
    const usersWithFirstAndLastMessageDates = await prisma.message.groupBy({
      by: ["session_id"],
      where: { created_at: dateRange.getDateFilter() },
      _min: { created_at: true },
      _max: { created_at: true },
    });

    const totalUserLifeSpanInDays = usersWithFirstAndLastMessageDates.reduce(
      (totalDays, user) => {
        const usersTotalLifeSpan =
          new Date(user._max.created_at).getTime() -
          new Date(user._min.created_at).getTime();
        const usersTotalLifeSpanInDays =
          usersTotalLifeSpan / (1000 * 60 * 60 * 24);
        return totalDays + usersTotalLifeSpanInDays;
      },
      0
    );

    return {
      averageUserLifeSpanInDays:
        Math.round(
          totalUserLifeSpanInDays / usersWithFirstAndLastMessageDates.length
        ) || 0,
    };
  }

  async getUserRetentionRate(dateRange) {
    const users = await prisma.profile.findMany({
      where: { createdAt: dateRange.getDateFilter() },
      select: {
        sessionId: true,
        createdAt: true,
        chat_sessions: {
          where: { start_time: dateRange.getDateFilter() },
          select: {
            end_time: true,
          },
          orderBy: {
            end_time: "desc",
          },
          take: 1,
        },
      },
    });

    const dayWiseCategorizedData = users.reduce(
      (acc, user) => {
        const userCreatedAt = new Date(user.createdAt);
        const lastUserMessage = new Date(user.chat_sessions[0].end_time);

        const userLifeSpanInDays =
          (lastUserMessage - userCreatedAt) / (1000 * 60 * 60 * 24);

        if (userLifeSpanInDays < 3) {
          acc["Three Days"] += 1;
          return acc;
        }

        if (userLifeSpanInDays < 7) {
          acc["Seven Days"] += 1;
          return acc;
        }

        if (userLifeSpanInDays < 14) {
          acc["Fourteen Days"] += 1;
          return acc;
        }

        if (userLifeSpanInDays < 30) {
          acc["Thirty Days"] += 1;
          return acc;
        }

        acc["More than Thirty Days"] = acc["More than Thirty Days"]
          ? acc["More than Thirty Days"] + 1
          : 1;
        return acc;
      },
      {
        "Three Days": 0,
        "Seven Days": 0,
        "Fourteen Days": 0,
        "Thirty Days": 0,
        "More than Thirty Days": 0,
      }
    );

    const retentionRate = Object.entries(dayWiseCategorizedData).map(
      ([key, value]) => ({
        period: key,
        rate: parseFloat(((value * 100) / users.length).toFixed(2)),
      })
    );

    return { retentionRate };
  }
}

module.exports = { RetentionAnalyticsRepository };
