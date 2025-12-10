// IMPORT CONFIG
require("dotenv").config();

// IMPORT DEPENDENCISES
const express =  require("express");
const app = express();
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path")
const port = process.env.PORT;

// IMPORT DATABASE INITIALIZATION
const { initializeDatabaseSync } = require("./utils/db-init");

// IMPORT FILESYSTEM
const { System } = require("./routes/system.routes");
const { Talk2Bella } =  require("./routes/talk.routes")
const { Authentication } = require("./routes/auth.routes")
const { Preference } = require("./routes/preference.routes");
const { AzureSpeechToText } = require("./controllers/voice.component");
const { AnalyticsRoutes } = require("./routes/analytics.routes");
const FILE_LIMIT = "3GB";

// IMPORT MIDDLEWARE
app.use(cors({
    origin: true
}))
app.use(bodyParser.text({ limit: FILE_LIMIT }));
app.use(bodyParser.json({ limit: FILE_LIMIT }));

// MAKE ROUTERS
const appRouter  =  express.Router();

// INTIALIZATION OF ROUTES
app.use('/newbackend/api', appRouter)
app.use('/newbackend/api/public', express.static(path.join(__dirname, './public')))


System(appRouter)
Talk2Bella(appRouter)
Authentication(appRouter)
Preference(appRouter)

AnalyticsRoutes(appRouter)
AzureSpeechToText(appRouter)

// INITIALIZE DATABASE - Auto-create tables if they don't exist
async function startServer() {
    try {
        console.log("🔍 Initializing database...");
        const dbInitialized = await initializeDatabaseSync();
        
        if (!dbInitialized) {
            console.error("❌ Database initialization failed. Server will not start.");
            process.exit(1);
        }
        
        // LISTENING START OF THE PROGRAM
        app.listen(port, () => {
            console.log("Centralized server is started in the port number", port)
        })
    } catch (error) {
        console.error("❌ Failed to start server:", error);
        process.exit(1);
    }
}

// Start the server
startServer();