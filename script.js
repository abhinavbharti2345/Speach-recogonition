const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition;
let isListening = false;

let textbox = document.getElementById("textbox");
let startBtn = document.getElementById("startBtn");
let stopBtn = document.getElementById("stopBtn");
let saveBtn = document.getElementById("saveBtn");
let notesList = document.getElementById("notesList");
let statusText = document.getElementById("status");

let fullTranscript = "";

if (!SpeechRecognition) {
  alert("Your browser does NOT support speech recognition. Please use Chrome or Edge.");
} else {
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";
}

startBtn.onclick = () => {
  if (!recognition) return;

  if (isListening) return;

  recognition.start();
  isListening = true;
  statusText.innerText = "🎤 Listening...";
};

stopBtn.onclick = () => {
  if (!recognition) return;

  recognition.stop();
  isListening = false;
  statusText.innerText = "🛑 Stopped";
};

if (recognition) {
  recognition.onresult = (event) => {
    let interim = "";
    let final = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      let t = event.results[i][0].transcript;

      if (event.results[i].isFinal) final += t + " ";
      else interim += t;
    }

    fullTranscript += final;
    textbox.value = fullTranscript + interim;
  };

  recognition.onerror = (e) => {
    statusText.innerText = "⚠️ Error: " + e.error;
    console.log("Recognition error:", e.error);
  };

  recognition.onend = () => {
    isListening = false;
    statusText.innerText = "Idle";
  };
}

saveBtn.onclick = () => {
  if (!textbox.value.trim()) return;

  let li = document.createElement("li");
  li.classList.add("note-item");

  let time = new Date().toLocaleTimeString();
  li.innerHTML = `<strong>${time}:</strong> ${textbox.value}`;

  notesList.appendChild(li);

  textbox.value = "";
  fullTranscript = "";
};
