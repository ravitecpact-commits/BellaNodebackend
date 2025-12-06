const prisma = require("../utils/prisma");

const UserSystemPreferenceModel = {
    getUserPreferences: async function (userId) {
        try {
            console.log(userId)         
            const preferences = await prisma.systemPreference.findFirst({
                where: {
                    userId: userId,
                },
            });

            if (!preferences || preferences.length === 0) {
                return { success: false, message: "Couldn't find any preferences for the user" };
            }

            return { success: true, preferences };
        } catch (error) {
            console.log("Error occurred while retrieving user preferences", error.message);
            throw error;
        }
    },

    addUserPreference: async function (userId, gender = "female", role = "friend", voiceQuality = "low", chatQuality = "medium") {
        try {
            const newPreference = await prisma.systemPreference.create({
                data: {
                    userId: userId,
                    gender: gender,
                    role: role,
                    voiceQuality: voiceQuality,
                    chatQuality: chatQuality,
                },
            });

            if (!newPreference) {
                return { success: false, message: "Couldn't create a new preference for the user" };
            }

            return { success: true, newPreference };
        } catch (error) {
            console.log("Error occurred while adding a new preference for the user", error.message);
            throw error;
        }
    },

    updateUserPreference: async function (preferenceId, updates = {}) {
        try {
            const updatedPreference = await prisma.systemPreference.update({
                where: { id: preferenceId },
                data: updates
            });

            console.log(updatedPreference)

            if (!updatedPreference) {
                return { success: false, message: "Couldn't update the preference" };
            }

            return { success: true, updatedPreference };
        } catch (error) {
            console.log("Error occurred while updating the user preference", error.message);
            throw error;
        }
    },
};

module.exports = {
    UserSystemPreferenceModel
};
