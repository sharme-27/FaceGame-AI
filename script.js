// Show popup modal
const popup = document.getElementById("popup");
const popupMessage = document.getElementById("popupMessage");
const popupOk = document.getElementById("popupOk");

popupMessage.innerText = "🎉 You reacted like emojis!";
popup.classList.remove("hidden");

popupOk.onclick = () => {
  popup.classList.add("hidden");
};


const startBtn = document.getElementById("startBtn");
const webcam = document.getElementById("webcam");
const expressionBox = document.getElementById("expressionBox");
const resultBox = document.getElementById("result");
const exitBtn = document.getElementById("exitBtn");
const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");
const videoBox = document.getElementById("videoBox"); // we will use this for GIF
const resultVideo = document.getElementById("resultVideo"); // now it can show GIF too
const qrCanvas = document.getElementById("qrCanvas");

const emojis = ["😀","😂","😎","😡","😭","😱","😴","🤔","😇"];
let gameEmojis = [];
let currentIndex = 0;
let stream;
let score = 0;
let model;

// ---------------------------
// Load BlazeFace model
// ---------------------------
async function loadModel() {
  model = await blazeface.load();
  console.log("BlazeFace loaded");
}
loadModel();

// ---------------------------
// Emoji → simplified expression
// ---------------------------
function emojiToExpression(emoji) {
  switch(emoji){
    case "😀": case "😂": case "😇": return "happy";
    case "😎": case "🤔": case "😴": return "neutral";
    case "😡": return "angry";
    case "😭": return "sad";
    case "😱": return "surprised";
    default: return "neutral";
  }
}

// ---------------------------
// Fake AI predictor
// ---------------------------
function predictExpression() {
  return Math.random() < 0.5 ? "happy" : "neutral";
}

// ---------------------------
// Start game
// ---------------------------
startBtn.addEventListener("click", async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({video:true});
    webcam.srcObject = stream;
    await webcam.play();
    webcam.classList.remove("hidden");
    expressionBox.classList.remove("hidden");
    progressContainer.classList.remove("hidden");
    startBtn.classList.add("hidden");
    document.getElementById("qrContainer").classList.add("hidden");

    gameEmojis = [];
    while(gameEmojis.length < 3){
      const rand = emojis[Math.floor(Math.random()*emojis.length)];
      if(!gameEmojis.includes(rand)) gameEmojis.push(rand);
    }

    currentIndex = 0;
    score = 0;
    showNextEmoji();
  } catch(err){
    alert("Camera access denied!");
    console.error(err);
  }
});

// ---------------------------
// Show emoji & detect expressions
// ---------------------------
function showNextEmoji(){
  if(currentIndex >= gameEmojis.length){
    finishGame();
    return;
  }

  const currentEmoji = gameEmojis[currentIndex];
  const expected = emojiToExpression(currentEmoji);
  expressionBox.innerText = currentEmoji;
  progressBar.style.width = "0%";

  let frameCount = 0;
  let successFrames = 0;
  let startTime = Date.now();

  const interval = setInterval(async ()=>{
    const elapsed = Date.now() - startTime;
    const progressPercent = Math.min((elapsed / 5000) * 100, 100);
    progressBar.style.width = progressPercent + "%";

    const predictions = await model.estimateFaces(webcam, false);
    if(predictions.length > 0){
      frameCount++;
      if(predictExpression() === expected) successFrames++;
    }
  }, 150);

  setTimeout(()=>{
    clearInterval(interval);
    if(frameCount && (successFrames / frameCount >= 0.25)) score++;
    currentIndex++;
    setTimeout(showNextEmoji, 500);
  }, 5000);
}

// ---------------------------
// Finish game (GIF feedback)
// ---------------------------
// Finish game
// Finish game
async function finishGame() {
  webcam.classList.add("hidden");
  expressionBox.classList.add("hidden");
  progressContainer.classList.add("hidden");

  if (stream) stream.getTracks().forEach(t => t.stop());

  // GIF links for different outcomes
  const gifs = {
    win: "https://media.giphy.com/media/26tknCqiJrBQG6bxC/giphy.gif",   // Win 🎉
    mid: "https://media.giphy.com/media/111ebonMs90YLu/giphy.gif",       // Mid 👍
    lose: "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif"   // Lose 💪
  };

  let gifSrc = "";
  if (score === 3) {
    gifSrc = gifs.win;
  } else if (score >= 1) {
    gifSrc = gifs.mid;
  } else {
    gifSrc = gifs.lose;
  }

  videoBox.classList.remove("hidden");
  exitBtn.classList.remove("hidden");

  // ✅ If resultGif already exists, just update src
  let resultGif = document.getElementById("resultGif");
  if (!resultGif) {
    resultGif = document.createElement("img");
    resultGif.id = "resultGif";
    resultGif.style.maxWidth = "100%";
    resultGif.style.borderRadius = "10px";
    videoBox.appendChild(resultGif);
  }
  resultGif.src = gifSrc;

  // Show score + motivation text
  let message = "";
  if (score === 3) message = "🏆 Congratulations, you nailed it!";
  else if (score >= 1) message = "👍 Good effort! Keep improving!";
  else message = "💪 Don’t give up, try again!";

  resultBox.innerHTML = `You scored ${score}/3 <br><b>${message}</b>`;
  resultBox.classList.remove("hidden");
}


// ---------------------------
// Exit
// ---------------------------
exitBtn.addEventListener("click", ()=>{
  if(stream) stream.getTracks().forEach(t => t.stop());
  document.body.innerHTML = `<div style="text-align:center;margin-top:100px;"><h1>Thanks for playing!</h1></div>`;
});

// ---------------------------
// Generate QR code
// ---------------------------
QRCode.toCanvas(qrCanvas, 'https://sharme-27.github.io/Face-Mimic-FGame/', function(error){
  if(error) console.error(error);
});
