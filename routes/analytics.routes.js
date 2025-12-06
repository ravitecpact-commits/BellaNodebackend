const { AnalyticsController } = require("../controllers/analytics.controller");
const { BehaviourAnalyticsRepository } = require("../services/analytics/repositories/BehaviouralAnalyticsRepository");
const { CoreAnalyticsRepository } = require("../services/analytics/repositories/CoreAnalyticsRepository");
const { EngagementAnalyticsRepository } = require("../services/analytics/repositories/EngagementAnalyticsRepository");
const { RetentionAnalyticsRepository } = require("../services/analytics/repositories/RetentionAnalyticsRepository");
const { UserAnalyticsRepository } = require("../services/analytics/repositories/UserAnalyticsRepository");

const repositories = {
  core: new CoreAnalyticsRepository(),
  engagement: new EngagementAnalyticsRepository(),
  behavioural: new BehaviourAnalyticsRepository(),
  retention: new RetentionAnalyticsRepository(),
  user: new UserAnalyticsRepository(),
}

const analyticsController = new AnalyticsController(repositories);

function AnalyticsRoutes(app) {
  app.get("/core-metrics", analyticsController.getCoreMetrics.bind(analyticsController));

  app.get("/engagement-metrics", analyticsController.getEngagementMetrics.bind(analyticsController));

  app.get("/behavioural-metrics", analyticsController.getBehaviouralMetrics.bind(analyticsController));

  app.get("/retention-metrics", analyticsController.getRetentionMetrics.bind(analyticsController));

  app.get("/users-analytics", analyticsController.getUserMetrics.bind(analyticsController));
}

module.exports = { AnalyticsRoutes };