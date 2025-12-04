// 1. Check browser support safely
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

// Define recognition variable outside to keep it accessible
let recognition = null;
let isListening = false;

if (!SpeechRecognition) {
  alert("Speech Recognition not supported in this browser. Please use Google Chrome or Edge.");
} else {
  // 2. Initialize only if supported
  recognition = new SpeechRecognition();
  recognition.continuous = true;    // Keep listening even if the user pauses
  recognition.interimResults = true; // Show results while speaking
  recognition.lang = "en-US";
}

let textbox = document.getElementById("textbox");
let startBtn = document.getElementById("startBtn");
let stopBtn = document.getElementById("stopBtn");
let saveBtn = document.getElementById("saveBtn");
let notesList = document.getElementById("notesList");
let statusText = document.getElementById("status"); // Feedback for user

let fullTranscript = "";

// --- EVENT HANDLERS ---

if (recognition) {
  
  // START
  startBtn.onclick = () => {
    if (isListening) return; // Prevent crashing if already running
    
    // Optional: Only clear if you want a fresh session every time
    // fullTranscript = ""; 
    // textbox.value = "";
    
    try {
      recognition.start();
      isListening = true;
      statusText.innerText = "🎤 Listening...";
      console.log("🎤 Listening started...");
    } catch (e) {
      console.error("Error starting recognition:", e);
    }
  };

  // STOP
  stopBtn.onclick = () => {
    if (!isListening) return;
    
    recognition.stop();
    isListening = false;
    statusText.innerText = "🛑 Stopped.";
    console.log("🛑 Listening stopped.");
  };

  // HANDLE RESULT
  recognition.onresult = (event) => {
    let interim = "";
    let final = "";

    // Iterate through results starting from the current event's index
    for (let i = event.resultIndex; i < event.results.length; i++) {
      let transcript = event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        final += transcript + " "; // Add space after final words
      } else {
        interim += transcript;
      }
    }

    // Update the master transcript with the new final text
    fullTranscript += final;

    // Update the textarea: History + Final (New) + Interim (Happening now)
    // We use a regex to clean up double spaces just in case
    textbox.value = (fullTranscript + interim).replace(/\s+/g, ' ');
  };

  // ERROR HANDLING (Crucial for debugging)
  recognition.onerror = (event) => {
    console.error("Speech Recognition Error:", event.error);
    statusText.innerText = "⚠️ Error: " + event.error;
    
    if (event.error === 'not-allowed') {
      alert("Microphone access denied. Please allow microphone permissions.");
    }
  };
  
  // Handle when the browser stops listening automatically (e.g., silence)
  recognition.onend = () => {
     isListening = false;
     statusText.innerText = "💤 Idle";
     // If you want it to ALWAYS listen, you can uncomment the line below:
     // recognition.start(); 
  };
}

// SAVE NOTE
saveBtn.onclick = () => {
  if (!textbox.value.trim()) return;

  let li = document.createElement("li");
  li.classList.add("note-item");
  
  // Add timestamp
  let now = new Date().toLocaleTimeString();
  li.innerHTML = `<strong>${now}:</strong> ${textbox.value}`;

  notesList.appendChild(li);
  
  // Reset for next note
  textbox.value = "";
  fullTranscript = "";
  statusText.innerText = "💾 Saved!";
};