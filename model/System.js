const prisma = require("../utils/prisma");

const SystemPreferenceModel = {
    create: async function (id) {
        try {
            const systemPreference = await prisma.systemPreference.create({
                data: {
                    userId: id,
                }
            });

            if (!systemPreference) {
                return { success: false, message: "Couldn't create the system preference" };
            }

            return { success: true, systemPreference };
        } catch (error) {
            console.log("Error occurred while creating system preference", error.message);
            throw error;
        }
    },

    update: async function (id, updates = {}) {
        try {
            const updatedSystemPreference = await prisma.systemPreference.update({
                where: { id: id },
                data: updates
            });

            if (!updatedSystemPreference) {
                return { success: false, message: "Couldn't update the system preference" };
            }

            return { success: true, updatedSystemPreference };
        } catch (error) {
            console.log("Error occurred while updating system preference", error.message);
            throw error;
        }
    },

    get: async function (id) {
        try {
            const systemPreference = await prisma.systemPreference.findFirst({
                where: { id: id }
            });

            if (!systemPreference) {
                return { success: false, message: "Couldn't find the system preference" };
            }

            return { success: true, systemPreference };
        } catch (error) {
            console.log("Error occurred while retrieving system preference", error.message);
            throw error;
        }
    },

    delete: async function (id) {
        try {
            const deletedSystemPreference = await prisma.systemPreference.delete({
                where: { id: id }
            });

            if (!deletedSystemPreference) {
                return { success: false, message: "Couldn't delete the system preference" };
            }

            return { success: true, deletedSystemPreference };
        } catch (error) {
            console.log("Error occurred while deleting system preference", error.message);
            throw error;
        }
    },
};

module.exports = {
    SystemPreferenceModel
};
