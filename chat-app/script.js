import { generate } from './ai.js';


// ===============================
// DOM
// ===============================

const chatList = document.getElementById("chat-list");
const messages = document.getElementById("messages");
const promptInput = document.getElementById("prompt");

const sendBtn = document.getElementById("send-btn");
const newChatBtn = document.getElementById("new-chat-btn");

const downloadBtn = document.getElementById("download-btn");
const uploadBtn = document.getElementById("upload-btn");
const deleteBtn = document.getElementById("delete-btn");

const fileInput = document.getElementById("file-input");

// ===============================
// State
// ===============================

let chats = [];
let currentChatId = null;

// 日本語IMEなどの変換状態を管理
let isComposing = false;
let suppressNextSendClick = false;

// ===============================
// Storage
// ===============================

function save() {

    localStorage.setItem(
        "chat-clone",
        JSON.stringify(chats)
    );
}

function load() {

    const data = localStorage.getItem("chat-clone");

    if (!data) {
        createChat();
        return;
    }
    chats = JSON.parse(data);
    currentChatId = chats[0].id;
}

// ===============================
// Chat
// ===============================

function createChat() {

    const chat = {
        id: Date.now(),
        title: "New Chat",
        messages: []
    };

    chats.unshift(chat);
    currentChatId = chat.id;

    save();
    render();
}

function currentChat() {

    return chats.find(
        chat => chat.id === currentChatId
    );
}

// ===============================
// Message
// ===============================

function addMessage(role, content) {

    const chat = currentChat();

    chat.messages.push({
        role,
        content
    });

    if (
        role === "user" &&
        chat.messages.length === 1
    ) {
        chat.title =
            content.slice(0, 20) ||
            "New Chat";
    }
    save();
}

function createMessageElement(role, content) {

    const wrapper =
        document.createElement("div");

    wrapper.className =
        `message ${role}`;

    const bubble =
        document.createElement("div");

    bubble.className = "bubble";
    bubble.textContent = content;

    wrapper.appendChild(bubble);

    return {
        element: wrapper,
        bubble
    };
}

// ===============================
// Render
// ===============================

// function renderSidebar() {
// 
//     chatList.innerHTML = "";
// 
//     chats.forEach(chat => {
// 
//         const item =
// 
//             document.createElement("div");
// 
//         item.className = "chat-item";
// 
//         if (chat.id === currentChatId) {
// 
//             item.classList.add("active");
// 
//         }
// 
//         item.textContent = chat.title;
// 
//         item.onclick = () => {
// 
//             currentChatId = chat.id;
// 
//             render();
// 
//         };
// 
//         chatList.appendChild(item);
// 
//     });
// 
// }

// function renderSidebar() {
// 
//     chatList.innerHTML = "";
// 
//     chats.forEach(chat => {
// 
//         const item = document.createElement("div");
// 
//         item.className = "chat-item";
// 
//         if (chat.id === currentChatId) {
// 
//             item.classList.add("active");
// 
//         }
// 
//         item.onclick = () => {
// 
//             currentChatId = chat.id;
// 
//             render();
// 
//         };
// 
//         const title = document.createElement("div");
// 
//         title.className = "chat-title";
// 
//         title.textContent = chat.title;
// 
//         const menu = document.createElement("button");
// 
//         menu.className = "chat-menu-btn";
// 
//         menu.textContent = "⋮";
// 
//         menu.onclick = e => {
// 
//             e.stopPropagation();
// 
//             openChatMenu(chat.id);
// 
//         };
// 
//         item.appendChild(title);
// 
//         item.appendChild(menu);
// 
//         chatList.appendChild(item);
// 
//     });
// }

function renderSidebar() {

    chatList.innerHTML = "";

    chats.forEach(chat => {

        const item = document.createElement("div");
        item.className = "chat-item";
        item.dataset.chatId = chat.id;

        if (chat.id === currentChatId) {
            item.classList.add("active");
        }

        item.addEventListener("click", () => {
            currentChatId = chat.id;
            render();
        });

        // タイトル
        const title = document.createElement("div");
        title.className = "chat-title";
        title.textContent = chat.title;

        // 三点メニュー
        const menu = document.createElement("button");
        menu.className = "chat-menu-btn";
        menu.textContent = "✏️";

        menu.addEventListener("click", e => {
            e.stopPropagation();
            startRename(chat.id);
        });

        item.appendChild(title);
        item.appendChild(menu);
        chatList.appendChild(item);
    });
}

function openChatMenu(chatId) {

    startRename(chatId);
}

function startRename(chatId) {

    const chat = chats.find(c => c.id === chatId);
    const item = chatList.querySelector(
        `[data-chat-id="${chatId}"]`
    );

    const title = item.querySelector(".chat-title");
    const input = document.createElement("input");
    input.className = "chat-title-input";
    input.value = chat.title;

    title.replaceWith(input);
    input.focus();
    input.select();

    function finish(saveTitle) {

        if (saveTitle) {
            const value = input.value.trim();
            chat.title = value || "New Chat";

            save();
        }

        render();
    }

    input.addEventListener("keydown", e => {

        if (e.key === "Enter") {
            finish(true);
        }

        else if (e.key === "Escape") {
            finish(false);
        }
    });

    input.addEventListener("blur", () => {
        finish(true);
    });
}

function renderMessages() {

    messages.innerHTML = "";

    const chat = currentChat();

    if (!chat) {
        return;
    }

    chat.messages.forEach(message => {
        const { element } = createMessageElement(
            message.role,
            message.content
        );

        messages.appendChild(element);
    });

    scrollBottom();
}

function render() {

    renderSidebar();
    renderMessages();
}

// ===============================
// Scroll
// ===============================

function scrollBottom() {

    messages.scrollTop =

        messages.scrollHeight;

}

// ===============================
// AI
// ===============================

async function generateReply() {

    const chat = currentChat();

    const { element, bubble } =
        createMessageElement(
            "assistant",
            ""
        );

    messages.appendChild(element);

    scrollBottom();

    const text =
        await generate(chat.messages);

    bubble.textContent = text;

    addMessage(
        "assistant",
        text
    );

    scrollBottom();
}

function sleep(ms) {

    return new Promise(resolve => {

        setTimeout(
            resolve,
            ms
        );
    });
}

// ===============================
// Send
// ===============================

async function send() {

    // IME変換中は送信しない
    if (isComposing) {
        return;
    }

    const text = promptInput.value.trim();

    if (!text) {
        return;
    }

    // AIの応答待ちより前に、入力欄を確実に空にする
    promptInput.value = "";
    promptInput.dispatchEvent(new Event("input", { bubbles: true }));

    addMessage(
        "user",
        text
    );

    const { element } =
        createMessageElement(
            "user",
            text
        );

    messages.appendChild(element);

    scrollBottom();

    await generateReply();
}

// ===============================
// Events
// ===============================

promptInput.addEventListener("compositionstart", () => {
    isComposing = true;
});

promptInput.addEventListener("compositionend", () => {
    isComposing = false;
});

// 変換中に送信ボタンを押した場合、そのクリックは変換確定だけに使う
sendBtn.addEventListener("pointerdown", () => {
    suppressNextSendClick = isComposing;
});

sendBtn.addEventListener("click", () => {
    if (suppressNextSendClick || isComposing) {
        suppressNextSendClick = false;
        promptInput.focus();
        return;
    }

    send();
});

newChatBtn.onclick = createChat;

promptInput.addEventListener(
    "keydown",
    e => {
        if (
            e.key === "Enter" &&
            !e.shiftKey &&
            !e.isComposing &&
            e.keyCode !== 229
        ) {
            e.preventDefault();
            send();
        }
    }
);

const themeBtn = document.getElementById("theme-btn");

// ===============================
// Theme
// ===============================

function loadTheme() {

    const theme =
        localStorage.getItem("theme") || "dark";

    document.body.dataset.theme = theme;

    updateThemeButton();
}

function saveTheme() {

    localStorage.setItem(
        "theme",
        document.body.dataset.theme
    );
}

function updateThemeButton() {

    if (document.body.dataset.theme === "light") {

        themeBtn.textContent = "🌙 Dark Mode";

    } else {

        themeBtn.textContent = "☀️ Light Mode";
    }
}

function toggleTheme() {

    if (document.body.dataset.theme === "dark") {
        document.body.dataset.theme = "light";
    } else {
        document.body.dataset.theme = "dark";
    }

    saveTheme();
    updateThemeButton();
}

themeBtn.onclick = toggleTheme;

themeBtn.textContent =
    document.body.dataset.theme === "dark"
        ? "☀️"
        : "🌙";


// Download
function downloadChats() {

    const json = JSON.stringify(
        chats,
        null,
        2
    );

    const blob = new Blob(
        [json],
        {
            type: "application/json"
        }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    const date =
        new Date()
        .toISOString()
        .slice(0, 10);

    a.href = url;

    a.download =
        `chat-history-${date}.json`;

    a.click();

    URL.revokeObjectURL(url);
}

// Upload
async function uploadChats(file) {

    try {
        const text =
            await file.text();

        const data =
            JSON.parse(text);

        if (
            !Array.isArray(data)
        ) {
            throw new Error();
        }

        chats = data;

        if (chats.length === 0) {
            createChat();
        } else {
            currentChatId =
                chats[0].id;
            save();
            render();
        }
    }

    catch {
        alert(
            "Load failed."
        );
    }
}

// Delete
function deleteAllChats() {

    if (

        !confirm(
            "Are you sure to delete all chat?"
        )

    ) {
        return;
    }

    chats = [];
    createChat();
}

downloadBtn.onclick =
    downloadChats;

uploadBtn.onclick =
    () => fileInput.click();

deleteBtn.onclick =
    deleteAllChats;

fileInput.onchange =
    e => {
        const file =
            e.target.files[0];

        if (!file) {
            return;
        }
        uploadChats(file);
        fileInput.value = "";
    };


// ===============================
// Init
// ===============================

loadTheme();
load();
render();
