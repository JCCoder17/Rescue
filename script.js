const btn = document.getElementById("btn");
const output = document.getElementById("affirmation");

const fallbackAffirmations = [
  "You are doing better than you think.",
  "This moment will pass.",
  "You have gotten through hard things before.",
  "Small steps still count.",
  "You can handle what is in front of you.",
  "Your effort matters.",
  "Take a breath. You are safe right now.",
  "You are allowed to start again."
];

function speak(text) {
  if (!("speechSynthesis" in window)) {
    console.log("Speech synthesis is not supported.");
    return;
  }

  const synth = window.speechSynthesis;

  // Stop any previous affirmation
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  // Configure the voice
  utterance.lang = "en-US";
  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.volume = 1;

  // Select an available English voice
  const voices = synth.getVoices();

  const englishVoice = voices.find(voice =>
    voice.lang.toLowerCase().startsWith("en")
  );

  if (englishVoice) {
    utterance.voice = englishVoice;
  }

  // Report speech errors for debugging
  utterance.onerror = function(event) {
    console.error("Speech error:", event.error);
  };

  // Resume in case the speech engine is paused
  synth.resume();

  synth.speak(utterance);
}

async function getAffirmation() {
  btn.disabled = true;
  output.textContent = "Finding an affirmation...";

  try {
    const res = await fetch(
      "https://rescue-api.jordankingsleyclarke.workers.dev/"
    );

    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }

    const data = await res.json();

    if (!data.affirmation) {
      throw new Error("No affirmation received");
    }

    const text = data.affirmation;

    output.textContent = text;
    speak(text);

  } catch (err) {
    console.error("Affirmation error:", err);

    const text =
      fallbackAffirmations[
        Math.floor(Math.random() * fallbackAffirmations.length)
      ];

    output.textContent = text;
    speak(text);

  } finally {
    btn.disabled = false;
  }
}


btn.addEventListener("click", getAffirmation);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js");
  });
}
