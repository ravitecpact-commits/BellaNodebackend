const JWT = require("jsonwebtoken");


const os = require('os');
const useragent = require('useragent');
const geoip = require('geoip-lite');



/**
 * Function to get client details from a request.
 * @param {Object} req - Express request object
 * @returns {Object} - IP address, MAC address, and device type
 */



async function userFromSession (req, res) {
    try {
      if (!!res && !!res.locals?.user) {
        return res.locals.user;
      }


      // console.log(req)
    
      const auth = req.header("Authorization");
      const token = auth ? auth.split(" ")[1] : null;
      // console.log({token})
      if (!token) {
        return null;
      }
    
      const valid = await decodeJWT(token);
      return valid;
    } catch (error) {
      return null
    }
}

async function reqBody (req) {
    return typeof req.body === "string"
    ? JSON.parse(req.body)
    : req.body;
}

function generateJWT (info={}, expiry='30d') {
  // console.log({info})
    if (!process.env.JWT_SECRET) {
      throw new Error("Cannot create JWT as JWT_SECRET is unset.");
    }
    const token =  JWT.sign(info, process.env.JWT_SECRET, { expiresIn: expiry });
    return token
    }

async function decodeJWT (jwtToken) {
    try {
        // console.log(JWT.verify(jwtToken, process.env.JWT_SECRET))
        return JWT.verify(jwtToken, process.env.JWT_SECRET);
      } catch {}
      return { p: null, id: null, username: null };
}



// async function getClientDetails(req) {
//   // Get IP address
//   const ipAddress = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

//   // Get MAC address (requires more advanced network tools; placeholder used here)
//   // const macAddress = 'MAC Address fetching is system-dependent';

//   // Parse User-Agent for device type
//   const agent = useragent.parse(req.headers['user-agent']);
//   const deviceType = agent.device.family || 'Unknown Device';

//   return {
//     ipAddress,
//     // macAddress,
//     deviceType,
//   };
// }


// const useragent = require('useragent');

async function getClientDetails(req) {
    try {
        // Extract IP address
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

        // Extract user-agent details
        const userAgent = useragent.parse(req.headers['user-agent']);

        // Device and OS details
        const deviceType = userAgent.device.toString() || 'Unknown Device';
        const osInfo = userAgent.os.toString() || 'Unknown OS';

        // MAC Address (requires additional logic, typically unavailable directly from headers)

        return {
            ipAddress,
            deviceType,
            osInfo,
        };
    } catch (error) {
        console.error('Error in getClientDetails:', error);
        throw error;
    }
}


// module.exports = getClientDetails;


module.exports = {
    userFromSession,
    reqBody,
    generateJWT,
    decodeJWT,
    getClientDetails
}