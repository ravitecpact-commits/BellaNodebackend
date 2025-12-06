import { UserActivity } from "../../model/user-activity";

async function userActivityLogger(user_id, action) {
  try {
    await UserActivity.logUserActivity(user_id, action);
  } catch (error) {
    console.error("Error occurred while logging user activity:", error.message);
  }
}