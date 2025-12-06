const axios = require("axios");
const removeMd = require('remove-markdown');


async function FlowConversation (question, slug) {
    try {
        const url = `${process.env.FLOW_URL}/bella-${slug}/chat`
        const myHeader =  new Headers;
        myHeader.append("content-type", "application/json")
        myHeader.append("Authorization", "Bearer M8FN9S1-CDT4DN2-PCHBCDK-MCGKARF")

        const rawData = {
            "message": question,
            "mode" : "chat"
        }

        let config = {
            method: 'post',
            maxBodyLength: Infinity,
            url: url,
            headers: myHeader,
            data : rawData
          };


        const response = await axios.request(config);

        let textresponse = response.data.textResponse;

        console.log({textresponse}, "1234567890")


        if(textresponse == "" || "Something went wrong!" || null) {
            textresponse = "Sorry, But you are Voilating the Santity of the conversation, Please Don't do these things, Ask me Something Else"
        }

        textresponse =  removeMd(textresponse)

        return textresponse;

    } catch(error) {
        console.log("1234567890-")
        console.log("Error Occured while reterving the Response", error.message)
        // throw error
        return "Sorry, But you are Voilating the Santity of the conversation, Please Don't do these things, Ask me Something Else"
    }


}


async function getUnwantedResponse() {

  const unwantedAnswer = [ "Apologies, but your input violates the integrity of our conversation. Kindly refrain from such actions and feel free to ask something appropriate.",
    "I'm sorry, but your message disrupts the constructive flow of our dialogue. Please avoid this and ask me something relevant instead.",
    "Unfortunately, your input is not in line with the conversational guidelines. Let’s keep it respectful—ask me something else.",
    "Sorry, but your message goes against the purpose of this discussion. Please refrain from such behavior and ask another question.",
    "I regret to inform you that this input is inappropriate for our conversation. Let’s redirect to something more meaningful—feel free to ask a different question."
  ] 
      const randomIndex = Math.floor(Math.random() * unwantedAnswer.length);
      return unwantedAnswer[randomIndex];
}

async function sessionFlowConversation (sessionId, message) {
    try {

      
        let embedId = "7620f55e-fecf-4749-bba5-bced7daebc78" ;


        let data = JSON.stringify({
            "sessionId": sessionId,
            "message": message
          });
          
          let config = {
            method: 'post',
            maxBodyLength: Infinity,
            url: `https://agent.pharynxai.in/api/embeds/${embedId}/stream-chat`,
            headers: { 
              'Content-Type': 'application/json'
            },
            data : data
          };


        const response = await axios.request(config);



        const textresponse = response.data;

        
        // console.log((response.data),typeof(response.data),"123456789", JSON.parse(response.data[0]))
        const cleanData = textresponse.replace('data: ', '');
        
        const parsedData = JSON.parse(cleanData);
        console.log({parsedData})



        if(parsedData.textResponse == null) {
            return await getUnwantedResponse();
        }
        return parsedData.textResponse;

    } catch(error) {
        console.log("Error Occured while reterving the Response", error.message)
        // throw error
        console.log("123456789098765432")
        return await getUnwantedResponse();

    }
}

async function deleteFirstChat(sessionId) {
  let data = JSON.stringify({
    "sessionId": sessionId
  });
  
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: 'https://agent.pharynxai.in/api/embed/7620f55e-fecf-4749-bba5-bced7daebc78/delete',
    headers: { 
      'Content-Type': 'application/json'
    },
    data : data
  };

  await axios.request(config)
  .then((response) => {
    console.log(JSON.stringify(response.data));
  })
  return;
}


async function deviceSessionFlowConversation (sessionId, message) {
    try {
        let embedId = "0ae341f0-9292-4e17-94a4-682d02ff806c";
        // let slug = ;
        // if (slug == 'intimate') {
        //     embedId = "7620f55e-fecf-4749-bba5-bced7daebc78"
        // } else if (slug == 'teacher') {
        //     embedId = "18b1a607-9c90-474c-83af-fc41ef8112ce"
        // } else {
        //     embedId = "0ae341f0-9292-4e17-94a4-682d02ff806c"
        // }

        // console.log({embedId}, {sessionId}, {message})


        let data = JSON.stringify({
            "sessionId": sessionId,
            "message": message
          });
          
          let config = {
            method: 'post',
            maxBodyLength: Infinity,
            url: `https://agent.pharynxai.in/api/embeds/${embedId}/stream-chat`,
            headers: { 
              'Content-Type': 'application/json'
            },
            data : data
          };


        const response = await axios.request(config);

        const textresponse = response.data;

        // console.log((response.data),typeof(response.data),"123456789", JSON.parse(response.data[0]))
        const cleanData = textresponse.replace('data: ', '');

        const parsedData = JSON.parse(cleanData);

        console.log(parsedData, typeof(parsedData), parsedData.textResponse)


        if(parsedData.textResponse == "") {
            return "No Valid response i have"
        }
        return parsedData.textResponse;

    } catch(error) {
        console.log("Error Occured while reterving the Response", error.message)
        throw error
    }
}


module.exports = {
    FlowConversation,
    sessionFlowConversation,
    deviceSessionFlowConversation,
    deleteFirstChat
}