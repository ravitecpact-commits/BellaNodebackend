const { userFromSession } = require("../utils/http");

function Service(app) {
    if (!app) return;

    app.get('/service/preference', async function (request, response) {
        try {
            const user = await userFromSession(request);
            if (!user) {
                return response.status(401).json({
                    success: "false",
                    message: "Unauthorized"
                })
            }
            

        } catch (error) {
            console.log("error Occured while Retreiving the Preference", error.message);
            return response.status(500).json({
                success: false,
                message: "Internal Server Error"
            })
        }
    } )


}

module.exports = {
    Service
}