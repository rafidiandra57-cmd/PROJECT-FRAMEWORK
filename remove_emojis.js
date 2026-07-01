const fs = require('fs');
const path = require('path');

const directories = [
  'd:/SEM4/FRAMEWORK/PROJECT-main/PROJECT-main/frontend/src',
  'd:/SEM4/FRAMEWORK/PROJECT-main/PROJECT-main/seller-app/src'
];

// Regex to match most common emojis and variation selectors
const emojiRegex = /(?:[\u2700-\u27bf]|(?:\ud83c[\udde6-\uddff]){2}|[\ud800-\udbff][\udc00-\udfff]|[\u0023-\u0039]\ufe0f?\u20e3|\u3299|\u3297|\u303d|\u3030|\u24c2|\ud83c[\udd70-\udd71]|\ud83c[\udd7e-\udd7f]|\ud83c\udd8e|\ud83c[\udd91-\udd9a]|\ud83c[\udde6-\uddff]|\ud83c[\ude01-\ude02]|\ud83c\ude1a|\ud83c\ude2f|\ud83c[\ude32-\ude3a]|\ud83c[\ude50-\ude51]|\u203c|\u2049|[\u25aa-\u25ab]|\u25b6|\u25c0|[\u25fb-\u25fe]|\u00a9|\u00ae|\u2122|\u2139|\ud83c\udc04|[\u2600-\u26FF]|\u2b05|\u2b06|\u2b07|\u2b1b|\u2b1c|\u2b50|\u2b55|\u231a|\u231b|\u2328|\u23cf|[\u23e9-\u23f3]|[\u23f8-\u23fa]|\ud83c\udccf|\u2934|\u2935|[\u2190-\u21ff])/g;

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Clean up emojis and any trailing/leading spaces caused by them
      let newContent = content.replace(emojiRegex, '');
      // Some emojis like 👨‍🍳 are combined with zero-width joiners and other characters
      // To be completely sure, we can also use a broader regex for any surrogate pairs that are emojis
      newContent = newContent.replace(/[\u{1F300}-\u{1F9FF}\u{1FA00}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2B50}\u{23F1}\u{23F2}\u{231A}\u{231B}]/gu, '');
      
      // Remove ZWJ and Variation Selector-16 which might be left behind
      newContent = newContent.replace(/[\u200D\uFE0F]/g, '');

      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent, 'utf8');
        console.log(`Removed emojis from: ${fullPath}`);
      }
    }
  }
}

directories.forEach(processDirectory);
console.log("Done removing emojis.");
