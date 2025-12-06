require('dotenv').config();
const { Buffer } = require('node:buffer');
const EventEmitter = require('events');
const fetch = require('node-fetch');
const axios = require("axios")
const fs = require("fs")
const path = require("path")

// const { markdownToTxt } = require('markdown-to-txt');



class TextToSpeechService extends EventEmitter {
  constructor() {
    super();
    this.nextExpectedIndex = 0;
    this.speechBuffer = {};
  }

//   async generate(gptReply, interactionCount, model) {

//     console.log(gptReply, interactionCount, model)
//     const { partialResponseIndex, partialResponse } = gptReply;

//     if (!partialResponse) { return; }
//       try {
//         let eleven_model;
//         eleven_model = process.env.MONICA_XI_MODEL_ID;
//         const myHeaders = new Headers();
//         myHeaders.append("Content-Type", "application/json");
//         myHeaders.append("xi-api-key", "sk_c7f122384281dfb48f4b306aba3c45cf6115421c99434ef0");
//         // myHeaders.append("accept", "audio/wav")
//         const raw = JSON.stringify({
//           "text": partialResponse,
//           "model_id": "eleven_turbo_v2_5",
//           "language_code": "hi"
//         })

//         console.log(eleven_model)
//         const requestOptions = {
//           method: "POST",
//           headers: myHeaders,
//           body: raw,
//           redirect: "follow"
//         };

//         const response = await fetch(
//           `https://api.elevenlabs.io/v1/text-to-speech/Qxb5zQvEo3DYQK2HNnXm/stream?optimize_streaming_latency=3&output_format=mp3_22050_32`, requestOptions
//         );
        
//         if (response.status === 200) {
//           const audioArrayBuffer = await response.arrayBuffer();
//           this.emit('speech', partialResponseIndex, Buffer.from(audioArrayBuffer).toString('base64'), partialResponse, interactionCount);
//         } else {
//           console.log('Eleven Labs Error:');
//           console.log(response);
//         }
//       } catch (err) {
//         console.error('Error occurred in XI LabsTextToSpeech service');
//         console.error(err);
//       }
//   }

  async VoiceFileGenerator (username, textResponse, gender ) {

    // let textResponse = markdownToTxt(textresponse);
    
    let voiceID;
    if(gender == "male") {
        voiceID = process.env.MALE_VOICE_ID;
    } else {
        voiceID = process.env.FEMALE_VOICE_ID;
    }

    console.log({voiceID})


    let data = JSON.stringify({
        "text": textResponse,
        "model_id": "eleven_turbo_v2_5",
        "language_code": "hi"
      });
      
      let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: `https://api.elevenlabs.io/v1/text-to-speech/${voiceID}?output_format=mp3_44100_128`,
        headers: { 
          'Content-Type': 'application/json', 
          'xi-api-key': process.env.ELEVENLABS_API
        },
        data : data,
         redirect: "follow"
      };

      console.log({config})

      const requestOptions = {
        method: "POST",
        headers: { 
            'Content-Type': 'application/json', 
            'xi-api-key': process.env.ELEVENLABS_API
          },
        body: data,
        redirect: "follow"
      }

    // console.log({voiceID}, config.url)
      const response =  await fetch(config.url, requestOptions)
    // const response =  await axios.request(config)

    // console.log(response.data)

    // const fs = fs.readSync()
    if (response.status == 200 ) {
        const audioArrayBuffer = await response.arrayBuffer();
        const audioBuffer = Buffer.from(audioArrayBuffer);

        // Assume folder comes from response or pre-defined location (e.g., './output/')
        const folderPath = path.resolve(__dirname, `../public/${username}/`); // Example folder path

        // Check if folder exists, create it if it doesn't
        if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
        }

        // Generate a file name (you can customize this)
        const fileName = `generated_audio_${Date.now()}.mp3`;

        // Create the full file path
        const filePath = path.resolve(folderPath, fileName);

        const PublicFile =  `${process.env.OWN_URL}/public/${username}/${fileName}`

        // Write the audio buffer to a file
        fs.writeFileSync(filePath, audioBuffer);
        
        console.log(`Audio file saved at: ${PublicFile}`);
        
        // Return the full file path
        return PublicFile;
    } else {
        console.error(`Error: Failed to fetch audio. Status code: ${response.status}`);
        throw new Error(`Failed to generate audio. Status code: ${response.status}`);
    }



  }


  async DeviceVoiceFileGenerator (username, textResponse, gender ) {
    let voiceID;
    if(gender == "male") {
        voiceID = 'iCEMyUhOwgAy0egMANye';
    } else {
        voiceID = 'PB6BdkFkZLbI39GHdnbQ';
    }

    console.log({voiceID})


    let data = JSON.stringify({
        "text": textResponse,
        "model_id": "eleven_turbo_v2_5",
        "language_code": "hi"
      });
      
      let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: `https://api.elevenlabs.io/v1/text-to-speech/${voiceID}?output_format=mp3_44100_128`,
        headers: { 
          'Content-Type': 'application/json', 
          'xi-api-key': 'sk_a76ec68103f5dde6da50cfca3806dd10e899ac4acc98c78d'
        },
        data : data,
         redirect: "follow"
      };

      console.log({config})

      const requestOptions = {
        method: "POST",
        headers: { 
            'Content-Type': 'application/json', 
            'xi-api-key': 'sk_a76ec68103f5dde6da50cfca3806dd10e899ac4acc98c78d'
          },
        body: data,
        redirect: "follow"
      }

    // console.log({voiceID}, config.url)
      const response =  await fetch(config.url, requestOptions)
    // const response =  await axios.request(config)

    // console.log(response.data)

    // const fs = fs.readSync()
    if (response.status == 200 ) {
        const audioArrayBuffer = await response.arrayBuffer();
        const audioBuffer = Buffer.from(audioArrayBuffer);

        // Assume folder comes from response or pre-defined location (e.g., './output/')
        const folderPath = path.resolve(__dirname, `../public/${username}/`); // Example folder path

        // Check if folder exists, create it if it doesn't
        if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
        }

        // Generate a file name (you can customize this)
        const fileName = `generated_audio_${Date.now()}.mp3`;

        // Create the full file path
        const filePath = path.resolve(folderPath, fileName);

        const PublicFile =  `${process.env.OWN_URL}/public/${username}/${fileName}`

        // Write the audio buffer to a file
        fs.writeFileSync(filePath, audioBuffer);
        
        console.log(`Audio file saved at: ${PublicFile}`);
        
        // Return the full file path
        return PublicFile;
    } else {
        console.error(`Error: Failed to fetch audio. Status code: ${response.status}`);
        throw new Error(`Failed to generate audio. Status code: ${response.status}`);
    }



  }



}

async function AzureSpeechToText(app) {
  app.get("/get-azure-speech-token", async (req, res) => {
    const speechKey = process.env.SPEECH_KEY;
    const speechRegion = process.env.SPEECH_REGION;

    const headers = {
      headers: {
        "Ocp-Apim-Subscription-Key": speechKey,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    };

    try {
      const tokenResponse = await axios.post(
        `https://${speechRegion}.api.cognitive.microsoft.com/sts/v1.0/issueToken`,
        null,
        headers
      );
      res.status(200).json({ token: tokenResponse.data, region: speechRegion });
    } catch (err) {
      res.status(401).send("There was an error authorizing your speech key.");
    }
  });
}

module.exports = { TextToSpeechService, AzureSpeechToText };