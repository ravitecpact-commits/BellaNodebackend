const {
  BehaviourAnalyticsRepository,
} = require("../services/analytics/repositories/BehaviouralAnalyticsRepository");
const {
  CoreAnalyticsRepository,
} = require("../services/analytics/repositories/CoreAnalyticsRepository");
const {
  EngagementAnalyticsRepository,
} = require("../services/analytics/repositories/EngagementAnalyticsRepository");
const {
  RetentionAnalyticsRepository,
} = require("../services/analytics/repositories/RetentionAnalyticsRepository");
const {
  UserAnalyticsRepository,
} = require("../services/analytics/repositories/UserAnalyticsRepository");
const { DateRange } = require("../utils/dateUtils");

/**
 * @typedef {Object} AnalyticsRepositories
 * @property {CoreAnalyticsRepository} core
 * @property {EngagementAnalyticsRepository} engagement
 * @property {BehaviourAnalyticsRepository} behavioural
 * @property {RetentionAnalyticsRepository} retention
 * @property {UserAnalyticsRepository} user
 */

class AnalyticsController {
  /**
   * @param {AnalyticsRepositories} repositories
   */
  constructor(repositories) {
    this.repositories = repositories;
  }

  async getCoreMetrics(req, res) {
    try {
      const dateRange = new DateRange(req.query.start, req.query.end);
      const metrics = await this.repositories.core.getCoreAnalytics(dateRange);
      res.status(200).json(metrics);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Internal Server Error", message: error.message });
    }
  }

  async getEngagementMetrics(req, res) {
    try {
      const dateRange = new DateRange(req.query.start, req.query.end);
      const metrics = await this.repositories.engagement.getEngagementAnalytics(
        dateRange
      );
      res.status(200).json(metrics);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Internal Server Error", message: error.message });
    }
  }

  async getBehaviouralMetrics(req, res) {
    try {
      const dateRange = new DateRange(req.query.start, req.query.end);
      const metrics =
        await this.repositories.behavioural.getBehaviouralAnalytics(dateRange);
      res.status(200).json(metrics);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Internal Server Error", message: error.message });
    }
  }

  async getRetentionMetrics(req, res) {
    try {
      const dateRange = new DateRange(req.query.start, req.query.end);
      const metrics = await this.repositories.retention.getRetentionAnalytics(
        dateRange
      );
      res.status(200).json(metrics);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Internal Server Error", message: error.message });
    }
  }

  async getUserMetrics(req, res) {
    try {
      let params = req.query;
      const dateRange = new DateRange(req.query.start, req.query.end);
      const metrics = await this.repositories.user.getUserAnalytics(params);
      res.status(200).json(metrics);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Internal Server Error", message: error.message });
    }
  }
}

module.exports = { AnalyticsController };
