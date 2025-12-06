const prisma = require("../../../utils/prisma");

class UserAnalyticsRepository {
  async getUserAnalytics({
    per_page_users = 10,
    current_page = 1,
    query,
    sort_column,
    sort_method,
  }) {
    try {
      per_page_users = parseInt(per_page_users) || 10;
      current_page = parseInt(current_page) || 1;

      const users = await prisma.profile.findMany({
        where: query
          ? {
              OR: [
                { name: { contains: query } },
                { email: { contains: query } },
              ],
            }
          : undefined,
        select: {
          name: true,
          email: true,
          createdAt: true,
          gender: true,
          preferences: {
            select: {
              pledge: true,
              voice: true,
              wantPremium: true,
            },
          },
          dob: true,
          isPremium: true,
          sessionId: true,
          _count: {
            select: {
              messages: true,
            },
          },
          streak: {
            where: {
              is_active: true,
            },
            select: {
              streak_count: true,
            },
          },
        },
        take: per_page_users,
        skip: (current_page - 1) * per_page_users,
        orderBy: {
          createdAt: sort_column === "createAt" ? sort_method : "desc",
        },
      });

      let usersData = users.map((user) => {
        return {
          ...user,
          streak: user.streak.length > 0 ? user.streak[0].streak_count : 0,
          totalMessages: user._count.messages,
        };
      });

      if (sort_column && sort_method && sort_column !== "createAt") {
        usersData = usersData.sort((a, b) => {
          if (sort_method === "asc") {
            return a[sort_column] > b[sort_column] ? 1 : -1;
          } else {
            return a[sort_column] < b[sort_column] ? 1 : -1;
          }
        });
      }

      const totalUsers = await prisma.profile.count();
      const totalPages = Math.ceil(totalUsers / per_page_users);
      return {
        success: true,
        users: usersData,
        meta: { totalPages, current_page, per_page_users },
      };
    } catch (error) {
      console.error("Error fetching user analytics:", error);
      throw new Error("Internal Server Error");
    }
  }
}

module.exports = { UserAnalyticsRepository };
