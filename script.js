import { t, getLanguage } from "./js/i18n.js";


const apps = [

    {
        title: "cards.chat.title",
        description: "cards.chat.description",
        icon: "💬",
        href: "chat-app",
        color: "#6fdcff"
    },

    {
        title: "cards.cot.title",
        description: "cards.cot.description",
        icon: "💭",
        href: "Look_inside_AI",
        color: "#6fdcff"
    },

    {
        title: "cards.game.title",
        description: "cards.game.description",
        icon: "🎮",
        href: "rl-playground",
        color: "#a884ff"
    },

    {
        title: "cards.image.title",
        description: "cards.image.description",
        icon: "📷",
        href: "camera-ai",
        color: "#ffb86b"
    },

    {
        title: "cards.learn.title",
        description: "cards.learn.description",
        icon: "📖",
        href: "learn.html",
        color: "#73f2b8"
    },

    {
        title: "cards.code.title",
        description: "cards.code.description",
        icon: "💻",
        href: "code.html",
        color: "#8fb7ff"
    },

    {
        title: "cards.more.title",
        description: "cards.more.description",
        icon: "✨",
        href: "#",
        color: "#ffffff"
    }

];


const grid = document.getElementById("app-grid");


// apps.forEach((app) => {
// 
//     const card = document.createElement("a");
// 
//     card.className = "app-card";
// 
//     card.href = app.href;
// 
//     card.innerHTML = `
// 
//         <div class="app-icon"
//              style="color:${app.color}">
//             ${app.icon}
//         </div>
// 
//         <div class="app-title">
//             ${app.title}
//         </div>
// 
//         <div class="app-description">
//             ${app.description}
//         </div>
// 
//         <div class="app-arrow">
//             →
//         </div>
// 
//     `;
// 
//     card.addEventListener("mousemove", (e) => {
// 
//     const rect = card.getBoundingClientRect();
// 
//     card.style.setProperty("--x", `${e.clientX - rect.left}px`);
//     card.style.setProperty("--y", `${e.clientY - rect.top}px`);
// 
//     });
// 
//     grid.appendChild(card);
// 
// });

/* ==========================================
   Scroll Fade
========================================== */

const observer = new IntersectionObserver((entries)=>{

    entries.forEach(entry=>{

        if(entry.isIntersecting){

            entry.target.classList.add("show");

        }

    });

},{
    threshold:.15
});

document
.querySelectorAll(".fade-in")
.forEach(el=>observer.observe(el));

/* ==========================================
   Background Particles
========================================== */

const particles = document.getElementById("particles");

for(let i=0;i<25;i++){

    const p=document.createElement("span");

    p.className="particle";

    p.style.left=Math.random()*100+"%";

    p.style.top=Math.random()*100+"%";

    p.style.animationDelay=(Math.random()*6)+"s";

    p.style.animationDuration=(5+Math.random()*5)+"s";

    p.style.opacity=.2+Math.random()*.5;

    particles.appendChild(p);

}

export function renderCards() {

    grid.innerHTML = "";

    apps.forEach(app => {

        const card = document.createElement("a");

        card.className = "app-card";

        card.href = app.href;

        card.innerHTML = `

            <div
                class="app-icon"
                style="color:${app.color}">

                ${app.icon}

            </div>

            <div class="app-title">

                ${t(app.title)}

            </div>

            <div class="app-description">

                ${t(app.description)}

            </div>

            <div class="app-arrow">

                →

            </div>

        `;

        card.addEventListener("mousemove", e => {

            const rect = card.getBoundingClientRect();

            card.style.setProperty("--x", `${e.clientX - rect.left}px`);
            card.style.setProperty("--y", `${e.clientY - rect.top}px`);

        });

        grid.appendChild(card);

    });

}
