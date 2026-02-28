const API = "http://127.0.0.1:5000";

const loadingScreen = document.getElementById("loadingScreen");
const chatApp = document.getElementById("chatApp");
const messages = document.getElementById("messages");
const input = document.getElementById("input");
const preview = document.getElementById("preview");


// =========================
// LOADING SCREEN
// =========================

setTimeout(() => {

    loadingScreen.style.display = "none";

    document.querySelector(".loading-bar-container").style.display = "none";

    chatApp.style.display = "flex";

    addMessage("Hello, I am EDITH. Your personal AI assistant.", "bot");

    speak("Hello, I am EDITH. Your personal AI assistant.");

}, 3000);



// =========================
// ADD MESSAGE
// =========================

function addMessage(text, type) {

    let msg = document.createElement("div");

    msg.className = "message " + type;

    msg.innerHTML = `
        ${text}
        <div class="timestamp">${time()}</div>
    `;

    messages.appendChild(msg);

    scroll();

}



// =========================
// SCROLL
// =========================

function scroll() {

    messages.scrollTop = messages.scrollHeight;

}



// =========================
// TIME
// =========================

function time() {

    return new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });

}



// =========================
// TYPING ANIMATION
// =========================

function showTyping() {

    let typing = document.createElement("div");

    typing.className = "typing";

    typing.id = "typing";

    typing.innerHTML = "<span></span><span></span><span></span>";

    messages.appendChild(typing);

    scroll();

}

function removeTyping() {

    let typing = document.getElementById("typing");

    if (typing) typing.remove();

}



// =========================
// SEND MESSAGE TO AI (REAL BACKEND)
// =========================

async function send() {

    let text = input.value.trim();

    if (!text) return;

    addMessage(text, "user");

    input.value = "";

    showTyping();

    try {

        let response = await fetch(API + "/ask", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: text
            })

        });

        let data = await response.json();

        removeTyping();

        addMessage(data.reply, "bot");

        speak(data.reply);

    }

    catch (error) {

        removeTyping();

        addMessage("Error connecting to EDITH brain.", "bot");

        console.error(error);

    }

}



// =========================
// VOICE INPUT
// =========================

function startVoice() {

    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();

    recognition.lang = "en-US";

    recognition.start();

    recognition.onresult = (event) => {

        let text = event.results[0][0].transcript;

        input.value = text;

        send();

    };

}



// =========================
// VOICE OUTPUT (GIRL VOICE)
// =========================

function speak(text) {

    const speech = new SpeechSynthesisUtterance(text);

    const voices = speechSynthesis.getVoices();

    speech.voice = voices.find(v =>
        v.name.toLowerCase().includes("female") ||
        v.name.toLowerCase().includes("zira") ||
        v.name.toLowerCase().includes("google uk english female")
    ) || voices[0];

    speech.rate = 1;

    speech.pitch = 1.2;

    speechSynthesis.speak(speech);

}



// =========================
// FILE UPLOAD
// =========================

function uploadFile() {

    document.getElementById("fileInput").click();

}

document.getElementById("fileInput").onchange = function () {

    let file = this.files[0];

    if (file.type.startsWith("image")) {

        let img = document.createElement("img");

        img.src = URL.createObjectURL(file);

        preview.appendChild(img);

        addMessage("Image uploaded", "user");

    }

    else {

        addMessage("File uploaded: " + file.name, "user");

    }

};



// =========================
// CAMERA OPEN (BACKEND)
// =========================

async function openCamera() {

    await fetch(API + "/camera/open");

    addMessage("Camera opened", "bot");

}



// =========================
// TAKE PHOTO (BACKEND)
// =========================

async function takePhoto() {

    await fetch(API + "/camera/photo");

    addMessage("Photo taken", "bot");

}



// =========================
// SAVE MEMORY
// =========================

async function saveMemory(text) {

    await fetch(API + "/memory/save", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            text: text
        })

    });

}



// =========================
// LOAD MEMORY
// =========================

async function loadMemory() {

    let res = await fetch(API + "/memory/load");

    let data = await res.json();

    addMessage("Memory: " + data.memory, "bot");

}



// =========================
// ENTER KEY
// =========================

input.addEventListener("keypress", (e) => {

    if (e.key === "Enter") {

        send();

    }

});
