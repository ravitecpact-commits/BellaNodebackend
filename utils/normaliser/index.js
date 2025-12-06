// const removeMd = require('remove-markdown');
// const { markdownToTxt } = require('markdown-to-txt');



function parseTextFromMarkDown(mdString) {
    const htmlString = marked(mdString);
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');
    const walker = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT);
  
    const textList = [];
    let currentNode = walker.currentNode;
  
    while(currentNode) {
      textList.push(currentNode.textContent);
      currentNode = walker.nextNode();
    }
  
    return textList;
  }

async function dateString2Date(dateString) {
console.log(dateString,typeof(dateString))
    const dt = dateString.split(/\-|\s/);
    console.log(dt, typeof(dt))
    return new Date(dt.slice(0, 3).reverse().join('-') + ' ' + dt[3]);
  }


// function 

module.exports = {
    parseTextFromMarkDown,
    dateString2Date
}