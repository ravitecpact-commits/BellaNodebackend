const prisma =  require("../utils/prisma");

const UserModel =  {
    create: async function (name, emailId) {
        try {
            const userdetails =  await prisma.user.create({
                data: {
                    name: name,
                    emailId: emailId
                }
            })
            if (!userdetails) {
                return { success: false, message: "Couldn't create the Dataset" }
            }

            // console.log(user)

            return { success: true, userdetails }
        } catch(error) {
            console.log("error occured while registering in db")
            throw error;
        }

    },
    update: async function (emailId, updates={}) {
        try {
            const user = await prisma.user.updateMany({
                data: updates
            })

            if(!user) {
                return { success: false, message: "Couldn't update the Dataset" }
            }
            return { success: true, user }
        }catch(error) {
            console.log("erroc occured while updating the User", error.message)
            throw error;
        }

    },
    get: async function (emailId) {
        try {
            const user = await prisma.user.findFirst({
                where: {
                    emailId: emailId
                }
            });
    
            if (!user) {
                return { success: false, message: "Couldn't get the user" };
            }
    
            return { success: true, user };
        } catch (error) {
            console.log("Error Occurred While Getting the User information", error.message);
            throw error;
        }
    },
    _get: async function (id) {
        try {
            const user = await prisma.user.findFirst({
                where: {
                    id: id
                }
            })
            if(!user) {
                return { success: false, message: "Couldn't get the user" };
            }
            return { success: true, user };
        } catch(error) {
            console.log("Error Occurred While Getting the User information", error.message);
            throw error;
        }
    }
    
}

module.exports = {
    UserModel
}