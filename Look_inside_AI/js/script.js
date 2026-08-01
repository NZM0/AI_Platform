let n_message = 0;
let n_analysis = 0;
let averageVolume = 0;

let particles = [];
let ripples = [];

let canvas;


async function sendMessage() {
    if (waitingResponse) return;

    const message = document.getElementById("message").value;

    if (message.trim() === "") {
        return;
    }

    waitingResponse = true;

    const chatBox = document.getElementById("chat-box");
    const chatBox2 = document.getElementById("chat-box2");

    chatBox.innerHTML += `<div><b>You: </b>${message}</div><br>`;
    requestAnimationFrame(() => {
        scrollToLatest();
    });

    document.getElementById("message").value = "";

    try {
        showThinking();

        // const response = await fetch("/send", {
        //     method: "POST",
        //     headers: {
        //         "Content-Type": "application/json"
        //     },
        //     body: JSON.stringify({
        //         message: message
        //     })
        // });
    
        const res = await generate(message);

        hideThinking();

        // const res_msg = await response.json();
        let analysis = res;
        let final_message;
        if (res.includes("<|channel>")) {
            final_message = res.split("<channel|>")[1];
            final_message = final_message.split("<turn|>")[0];
        } else {
            final_message = res.split("<turn|>")[0];
        }

        const div_ana = document.createElement('div');
        div_ana.id = "analysis_" + String(n_message);
        div_ana.innerHTML = "<b>Analysis: </b><br>";
        chatBox2.appendChild(div_ana);
        await displayTextGradually(analysis, div_ana);
        chatBox2.appendChild(
            document.createElement('br')
        );
        n_analysis += 1;

        const div_msg = document.createElement('div');
        div_msg.id = "msg_" + String(n_message);
        div_msg.innerHTML = "<b>Gemma 4: </b>";
        chatBox.appendChild(div_msg);
        await displayTextGradually(final_message, div_msg);
        chatBox.appendChild(
            document.createElement('br')
        );
        n_message += 1;

        // if (synthesisEnabled) {
        //     speak(final_message);
        // }

        scrollToLatest();

    } finally {
        waitingResponse = false;
    }
}

function sleep(ms) {
    return new Promise(
        (resolve) => {
            setTimeout(resolve, ms)
        }
    );
}

async function displayTextGradually(text, dom, speed=4) {
    for (let char of text) {
        dom.innerHTML += char;
        scrollToLatest();
        await sleep(speed);
    }
}

// const output = document.getElementById("output");
// displayTextGradually('asdfghjklzxcvbnm', output, 16);

function speak(text) {
    if (!synthesisEnabled) {
        return;
    }

    waitingResponse = true;

    const synth = window.speechSynthesis;
    synth.onvoicechanged = () => {
        this.voices = synth.getVoices();
    }
    const voices = synth.getVoices()
    // console.log(voices);

    // 28: SpeechSynthesisVoice {
    //     voiceURI: 'Eddy (Japanese (Japan))', 
    //     name: 'Eddy (Japanese (Japan))', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 43: SpeechSynthesisVoice {
    //     voiceURI: 'Flo (Japanese (Japan))', 
    //     name: 'Flo (Japanese (Japan))', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 60: SpeechSynthesisVoice {
    //     voiceURI: 'Grandma (Japanese (Japan))', 
    //     name: 'Grandma (Japanese (Japan))', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 74: SpeechSynthesisVoice {
    //     voiceURI: 'Grandpa (Japanese (Japan))', 
    //     name: 'Grandpa (Japanese (Japan))', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 85: SpeechSynthesisVoice {
    //     voiceURI: 'Kyoko', 
    //     name: 'Kyoko', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 114: SpeechSynthesisVoice {
    //     voiceURI: 'Reed (Japanese (Japan))', 
    //     name: 'Reed (Japanese (Japan))', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 129: SpeechSynthesisVoice {
    //     voiceURI: 'Rocko (Japanese (Japan))', 
    //     name: 'Rocko (Japanese (Japan))', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 143: SpeechSynthesisVoice {
    //     voiceURI: 'Sandy (Japanese (Japan))', 
    //     name: 'Sandy (Japanese (Japan))', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 159: SpeechSynthesisVoice {
    //     voiceURI: 'Shelley (Japanese (Japan))', 
    //     name: 'Shelley (Japanese (Japan))', 
    //     lang: 'ja-JP', 
    //     localService: true, 
    //     default: false
    // }, 
    // 190: SpeechSynthesisVoice {
    //     voiceURI: 'Google 日本語', 
    //     name: 'Google 日本語', 
    //     lang: 'ja-JP', 
    //     localService: false, 
    //     default: false
    // }

    const uttr = new SpeechSynthesisUtterance(text);

    uttr.onend = () => {
        if (!voiceEnabled) {
            recognitionStarted = false;
            return;
        }
        waitingResponse = false;
        recognitionStarted = false;
    };

    if (hasJapanese(text)) {
        uttr.lang = "ja-JP";
        uttr.voice = voices[190];
        // uttr.rate = 1;
    } else {
        uttr.lang = "en-EN";
        uttr.voice = voices[0];
    }

    // uttr.text = text;

    // uttr.lang = "ja-JP";
    // uttr.rate = 1.25;
    // uttr.pitch = 0.75;
    // uttr.volume = 1;
    synth.speak(uttr);
}


function hasJapanese(text) {
    if (/\p{Script=Hiragana}/u.test(text)) return true;
    if (/\p{Script=Katakana}/u.test(text)) return true;
    if (/\p{Script=Han}/u.test(text)) return true;

    return false;
}


async function talk() {

    if (waitingResponse) return;

    const message = document.getElementById("text-voice-input").value;

    if (message.trim() === "") {
        return;
    }

    waitingResponse = true;

    const chatBox = document.getElementById("chat-box");
    const chatBox2 = document.getElementById("chat-box2");

    chatBox.innerHTML += `<div><b>You: </b>${message}</div><br>`;
    requestAnimationFrame(() => {
        scrollToLatest();
    });

    try {
        showThinking();
        
        // const response = await fetch("/send", {
        //     method: "POST",
        //     headers: {
        //         "Content-Type": "application/json"
        //     },
        //     body: JSON.stringify({
        //         message: message
        //     })
        // });

        const res = await generate(message);

        hideThinking();

        // const res_msg = await response.json();
        // const analysis = res_msg.analysis;
        // const final_message = res_msg.final_message;

        let analysis = res;
        let final_message;
        if (res.includes("<|channel>")) {
            final_message = res.split("<channel|>")[1];
            if (final_message.includes("<turn|>")) {
                final_message = final_message.split("<turn|>")[0];
            }
        } else {
            if (res.includes("<turn|>")) {
                final_message = res.split("<turn|>")[0];
            } else {
                final_message = res;
            }
        }

        const div_ana = document.createElement('div');
        div_ana.id = "analysis_" + String(n_message);
        div_ana.innerHTML = "<b>Analysis: </b>";
        chatBox2.appendChild(div_ana);
        await displayTextGradually(analysis, div_ana);
        chatBox2.appendChild(
            document.createElement('br')
        );
        n_analysis += 1;

        const div_msg = document.createElement('div');
        div_msg.id = "msg_" + String(n_message);
        div_msg.innerHTML = "<b>Gemma 4: </b>";
        chatBox.appendChild(div_msg);
        await displayTextGradually(final_message, div_msg);
        chatBox.appendChild(
            document.createElement('br')
        );
        n_message += 1;

        // speak(final_message);

        scrollToLatest();

        // chatBox.innerHTML += `
        //     <div class="message">
        //         <span class="user">Chappy</span>:
        //         ${final_message}
        //     </div>
        // `;
    } finally {
        waitingResponse = false;
    }
}

let voiceEnabled = true;
let synthesisEnabled = true;

let waitingResponse = false;
let recognitionStarted = false;
let recognition;

  // const textAll = document.getElementById("textAll");
  const textInput = document.getElementById("text-voice-input");

  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      source.connect(analyser);

      const bufferLength = analyser.fftSize;
      const dataArray = new Uint8Array(bufferLength);
      // const threshold = 10; // 閾値（環境に合わせて調整してください）
      const threshold = 0;

      // let waitingResponse = false;
      // let recognitionStarted = false;

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert('このブラウザは音声認識に対応していません。');
        return;
      }
      recognition = new SpeechRecognition();
      recognition.lang = 'ja-JP';
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        if (waitingResponse) {
            return;
        }
        
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        textInput.value = transcript;
        if (event.results[event.results.length - 1].isFinal) {
          // textAll.value += transcript + "\n";
          talk();
          textInput.value = '';
        }
      };

      recognition.onstart = () => {
        recognitionStarted = true;
      };

      recognition.onend = () => {
        recognitionStarted = false;
      };

      recognition.onerror = (e)=>{
        console.log("recognition error", e.error);
        recognitionStarted = false;
        waitingResponse = false;
      }

      function detectSound() {
        analyser.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          let value = dataArray[i] - 128;
          sum += Math.abs(value);
        }
        const average = sum / bufferLength;
        // averageVolume = average;
        averageVolume = averageVolume * 0.8 
            + average * 0.08;

        if (
            voiceEnabled &&
            average > threshold && 
            !recognitionStarted &&
            !waitingResponse
        ) {
          console.log('音声検出：音声認識を開始します。');
          recognition.start();
          recognitionStarted = true;
        }

        requestAnimationFrame(detectSound);
      }

      detectSound();
    })
    .catch(err => {
      console.error('マイクへのアクセスエラー:', err);
    });

    
function voiceOn() {

    voiceEnabled = !voiceEnabled;

    const btn = document.getElementById("voice-btn");

    if (voiceEnabled) {
        btn.textContent = "voice recognition ON";
        btn.style.backgroundColor = "rgb(63, 169, 255)";
    } else {
        btn.textContent = "voice recognition OFF";
        btn.style.backgroundColor = "rgb(255, 111, 145)";

        // 認識中なら停止
        if (recognitionStarted) {
            recognition.stop();
        }
    }
}

function voiceSynthesisOn() {

    synthesisEnabled = !synthesisEnabled;

    const btn = document.getElementById("voice-synthesis-btn");

    if (synthesisEnabled) {

        btn.textContent =
            "voice synthesis ON";

        btn.style.backgroundColor =
            "rgb(63,169,255)";

    } else {

        btn.textContent =
            "voice synthesis OFF";

        btn.style.backgroundColor =
            "rgb(255,111,145)";

        // 読み上げ中なら停止
        // window.speechSynthesis.cancel();
    }
}

function setup() {
    canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent("canvas");
    canvas.style("z-index", -10);
    textFont("Arial");
}

function windowResized(){
	setup();
}

function draw(){

    background(
        0,
        map(
            averageVolume,
            0,
            20,
            40,
            10
        )
    );

    for(let r of ripples){
        r.update();
        r.draw();
    }

    for(let p of particles){
        p.update();
        p.draw();
    }

    particles=
        particles.filter(
            p => p.life > 0
        );

    ripples=
        ripples.filter(
            p => p.life > 0
        );

    drawCenterGlow();
}

// function drawCenterGlow(){
// 
//     noStroke();
// 
//     for(let i=0;i<30;i++){
// 
//         fill(
//             100,
//             150,
//             255,
//             5
//         );
// 
//         circle(
//             width/2,
//             height/2,
//             100+i*10
//         );
//     }
// 
// }

function drawCenterGlow(){

    noStroke();

    let volumeSize = map(
        averageVolume,
        0,
        20,
        0,
        250
    );

    let alpha = map(
        averageVolume,
        0,
        20,
        5,
        25
    );

    for(let i = 0; i < 30; i++){

        fill(
            100,
            150,
            255,
            alpha
        );

        circle(
            width / 2,
            height / 2,
            100 + i * 10 + volumeSize
        );
    }
}

function scrollToLatest() {

    const chatBox =
        document.getElementById("chat-box");

    const chatBox2 =
        document.getElementById("chat-box2");

    chatBox.scrollTop =
        chatBox.scrollHeight;

    chatBox2.scrollTop =
        chatBox2.scrollHeight;
}

function showThinking(){

    document
        .getElementById("thinking-overlay")
        .style.display = "flex";

}

function hideThinking(){

    document
        .getElementById("thinking-overlay")
        .style.display = "none";

}


