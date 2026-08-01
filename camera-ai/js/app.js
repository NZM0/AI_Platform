const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const status = document.getElementById("status");

let model;

async function setupCamera(){

    const stream = await navigator.mediaDevices.getUserMedia({
        video:true,
        audio:false
    });

    video.srcObject = stream;

    return new Promise(resolve=>{
        video.onloadedmetadata=()=>{
            resolve();
        };
    });
}

function draw(predictions){

    ctx.clearRect(0,0,canvas.width,canvas.height);

    predictions.forEach(pred=>{

        const [x,y,w,h]=pred.bbox;

        ctx.strokeStyle="#00ff00";
        ctx.lineWidth=3;

        ctx.strokeRect(x,y,w,h);

        ctx.fillStyle="#00ff00";

        ctx.font="18px Arial";

        const text=`${pred.class} ${(pred.score*100).toFixed(1)}%`;

        ctx.fillText(text,x,y>20?y-5:20);

    });

}

async function detect(){

    const predictions = await model.detect(video);

    draw(predictions);

    status.innerText =
        `${predictions.length} object(s)`;

    requestAnimationFrame(detect);

}

async function main(){

    status.innerText="Starting camera...";

    await setupCamera();

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    status.innerText="Loading model...";

    model = await cocoSsd.load();

    status.innerText="Detecting...";

    detect();

}

main();
