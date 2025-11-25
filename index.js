/* --------------------------------------------------
   IMPORTS
-------------------------------------------------- */

import { tweetsData } from "./data.js";
import { v4 as uuidv4 } from "https://jspm.dev/uuid";

/* --------------------------------------------------
   LOCAL STORAGE
-------------------------------------------------- */
function saveTweets() {
  localStorage.setItem("tweetsData", JSON.stringify(tweetsData));
}

let storedTweets = JSON.parse(localStorage.getItem("tweetsData"));

if (storedTweets) {
  tweetsData.length = 0;
  tweetsData.push(...storedTweets);
}

/* --------------------------------------------------
   EVENT DELEGATION
-------------------------------------------------- */
document.addEventListener("click", function (e) {
  if (e.target.dataset.like) {
    handleLikeClick(e.target.dataset.like);
  } else if (e.target.dataset.retweet) {
    handleRetweetClick(e.target.dataset.retweet);
  } else if (e.target.dataset.reply) {
    handleReplyClick(e.target.dataset.reply);
  } else if (e.target.dataset.sendReply) {
    handleSendReply(e.target.dataset.sendReply);
  } else if (e.target.id === "tweet-btn") {
    handleTweetBtnClick();
  } else if (e.target.dataset.deleteTweet) {
    handleTweetDelete(e.target.dataset.deleteTweet);
  }
});

/* --------------------------------------------------
   LIKE HANDLER
-------------------------------------------------- */
function handleLikeClick(tweetId) {
  const tweet = tweetsData.find((t) => t.uuid === tweetId);

  tweet.isLiked = !tweet.isLiked;
  tweet.likes += tweet.isLiked ? 1 : -1;
  saveTweets();
  render();
}

/* --------------------------------------------------
   RETWEET HANDLER
-------------------------------------------------- */
function handleRetweetClick(tweetId) {
  const tweet = tweetsData.find((t) => t.uuid === tweetId);

  tweet.isRetweeted = !tweet.isRetweeted;
  tweet.retweets += tweet.isRetweeted ? 1 : -1;
  saveTweets();

  render();
}

/* --------------------------------------------------
   NEW TWEET
-------------------------------------------------- */
function handleTweetBtnClick() {
  const tweetInput = document.getElementById("tweet-input");

  if (tweetInput.value) {
    tweetsData.unshift({
      handle: "@Scrimba",
      profilePic: "images/scrimbalogo.png",
      likes: 0,
      retweets: 0,
      tweetText: tweetInput.value,
      replies: [],
      isLiked: false,
      isRetweeted: false,
      isReplying: false,
      uuid: uuidv4(),
    });
    saveTweets();

    render();
    tweetInput.value = "";
  }
}

/* --------------------------------------------------
   TOGGLE REPLY SECTION
-------------------------------------------------- */
function handleReplyClick(tweetId) {
  const tweet = tweetsData.find((t) => t.uuid === tweetId);
  tweet.isReplying = !tweet.isReplying;
  saveTweets();

  render();
}

/* --------------------------------------------------
   SEND REPLY
-------------------------------------------------- */
function handleSendReply(tweetId) {
  const textarea = document.getElementById(`reply-${tweetId}`);
  const text = textarea.value.trim();
  if (!text) return;

  const tweet = tweetsData.find((t) => t.uuid === tweetId);

  tweet.replies.push({
    handle: "@Scrimba",
    profilePic: "images/scrimbalogo.png",
    tweetText: text,
    uuid: uuidv4(),
  });
  saveTweets();

  render();
}

/* --------------------------------------------------
   Delete Tweet
-------------------------------------------------- */
function handleTweetDelete(tweetId) {
  const index = tweetsData.findIndex((t) => t.uuid === tweetId);
  if (index !== -1) {
    tweetsData.splice(index, 1);
  }
  saveTweets();
  render();
}

/* --------------------------------------------------
   RENDER FEED
-------------------------------------------------- */
function getFeedHtml() {
  let feedHtml = ``;

  tweetsData.forEach(function (tweet) {
    const likeIconClass = tweet.isLiked ? "liked" : "";
    const retweetIconClass = tweet.isRetweeted ? "retweeted" : "";

    let repliesHtml = "";
    if (tweet.replies.length > 0) {
      tweet.replies.forEach(function (reply) {
        repliesHtml += `
                <div class="tweet-reply">
                    <div class="tweet-inner">
                        <img src="${reply.profilePic}" class="profile-pic">
                        <div>
                            <p class="handle">${reply.handle}</p>
                            <p class="tweet-text">${reply.tweetText}</p>
                        </div>
                    </div>
                </div>
                `;
      });
    }

    feedHtml += `
<div class="tweet">
    <div class="tweet-inner">
        <img src="${tweet.profilePic}" class="profile-pic">
        <div>
            <p class="handle">${tweet.handle}</p>
            <p class="tweet-text">${tweet.tweetText}</p>
            <div class="tweet-details">
                <span class="tweet-detail">
                    <i class="fa-regular fa-comment-dots" 
                    data-reply="${tweet.uuid}"></i>
                    ${tweet.replies.length}
                </span>
                <span class="tweet-detail">
                    <i class="fa-solid fa-heart ${likeIconClass}" 
                    data-like="${tweet.uuid}"></i>
                    ${tweet.likes}
                </span>
                <span class="tweet-detail">
                    <i class="fa-solid fa-retweet ${retweetIconClass}" 
                    data-retweet="${tweet.uuid}"></i>
                    ${tweet.retweets}
                </span> 
                <span class="tweet-detail ${
                  tweet.handle === "@Scrimba" ? "" : "hidden"
                }">
                    <i class="fa-solid fa-trash" 
                    data-delete-tweet="${tweet.uuid}"></i>
                </span>
            </div>
        </div>
        
    </div>

    <div class="${tweet.isReplying ? "" : "hidden"}" id="replies-${tweet.uuid}">
        ${repliesHtml}
        <div class="reply-input">
            <textarea id="reply-${
              tweet.uuid
            }" class="reply-textarea"></textarea>
            <button data-send-reply="${tweet.uuid}">Reply</button>
        </div>
    </div>
    
    
</div>
`;
  });

  return feedHtml;
}

function render() {
  document.getElementById("feed").innerHTML = getFeedHtml();
}

render();
