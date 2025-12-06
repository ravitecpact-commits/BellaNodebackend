const { DateRange } = require("../../../utils/dateUtils");
const prisma = require("../../../utils/prisma");

class CoreAnalyticsRepository {
  async getCoreAnalytics(dateRange) {
    const totalSessions = await this.getTotalSessions(dateRange);
    const totalUniqueUsers = await this.getTotalUniqueUsers(dateRange);
    const totalActiveUsers = await this.getTotalActiveUsers(dateRange);

    const { peakUsageTime, peakUsageTimeData, peakUsageDay, peakUsageDayData } = await this.getPeakUsageTimeAndDay(dateRange, totalUniqueUsers);
    const peakUsageTimeRes = {
      daily: peakUsageTime,
      weekly: peakUsageDay,
    }
    const dailyActiveUsers = await this.getDailyActiveUsers(dateRange);

    return {
      totalSessions: totalSessions,
      totalUniqueUsers: totalUniqueUsers,
      totalActiveUsers: totalActiveUsers,
      peakUsageTime: peakUsageTimeRes,
      dailyActiveUsers: dailyActiveUsers,
      peakUsageDayData: peakUsageDayData,
      peakUsageTimeData: peakUsageTimeData
    }
  }

  async getDailyActiveUsers(dateRange) {
    const sessions = await prisma.chatSession.groupBy({
      by: ["start_time"],
      where: { start_time: dateRange.getDateFilter() },
      _count: { session_id: true },
      orderBy: { start_time: "asc" },
    });

    return this.formatDailyUsers(sessions);
  }

  async getTotalSessions(dateRange) {
    const totalSessions = await prisma.chatSession.count({
      where: { start_time: dateRange.getDateFilter() },
    });
    return Number(totalSessions);
  }

  async getTotalUniqueUsers(dateRange) {
    return prisma.profile.count({
      where: {
        messages: {
          some: {
            created_at: dateRange.getDateFilter(),
          },
        },
      },
    });
  }

  async getTotalActiveUsers() {
    const prev48HourTime = new Date(Date.now() - 48 * 60 * 60 * 1000);

    return prisma.profile.count({
      where: {
        messages: {
          some: {
            created_at: prev48HourTime,
          },
        },
      },
    });
  }

  async getPeakUsageTimeAndDay(dateRange, userCount) {
    const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const HOURS = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0') + ':00');

    const messageData = await prisma.message.findMany({
      select: { created_at: true },
      where: { created_at: dateRange.getDateFilter() },
    });

    const { peakUsageDay, peakUsageTime } = messageData.reduce(
      (acc, message) => {
        const hour = message.created_at.getHours();
        const day = message.created_at.getDay();

        acc.peakUsageDay[DAYS[day]]++;
        acc.peakUsageTime[HOURS[hour]]++;

        return acc;
      },
      {
        peakUsageDay: DAYS.reduce((acc, day) => ({ ...acc, [day]: 0 }), {}),
        peakUsageTime: HOURS.reduce((acc, hour) => ({ ...acc, [hour]: 0 }), {}),
      },
    );

    const peakUsageTimeData = this.calculateNormalizedData(peakUsageTime, userCount, 'hour');
    const peakUsageDayData = this.calculateNormalizedData(peakUsageDay, userCount, 'day');

    return {
      peakUsageTimeData,
      peakUsageDayData,
      peakUsageTime: this.getPeakValue(peakUsageTimeData, 'hour'),
      peakUsageDay: this.getPeakValue(peakUsageDayData, 'day'),
    };
  }

  calculateNormalizedData(data, userCount, keyName) {
    return Object.entries(data).map(([key, count]) => ({
      [keyName]:key,
      count: Math.round(count / userCount),
    }));
  }

  getPeakValue(data, keyName) {
    return data.reduce((peak, item) => (item.count > peak.count ? item : peak), { count: 0 })[keyName];
  }

  formatDailyUsers(sessions) {
    const formattedResult = sessions.reduce((result, session) => {
      const date = session.start_time.toISOString().split("T")[0]; // Extract date (YYYY-MM-DD)
      if (!result[date]) {
        result[date] = { date, users: 0 };
      }
      result[date].users += 1; // Increment unique user count for the date
      return result;
    }, {});

    return Object.values(formattedResult).map(({ date, users }) => ({
      date,
      users: Number(users),
    }));
  }
}

module.exports = { CoreAnalyticsRepository };
