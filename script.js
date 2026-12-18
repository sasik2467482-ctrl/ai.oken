
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const chatArea = document.getElementById("chatArea");
const welcome = document.getElementById("welcome");
const historyList = document.getElementById("historyList");

const homeBtn = document.getElementById("homeBtn");
const historyBtn = document.getElementById("historyBtn");
const settingsBtn = document.getElementById("settingsBtn");
const aboutBtn = document.getElementById("aboutBtn");
const newChatBtn = document.getElementById("newChatBtn");
const keshulaBtn = document.getElementById("keshulaBtn");
const themeBtn = document.getElementById("themeBtn");
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const toast = document.getElementById("toast");
const statusText = document.getElementById("statusText");

let chats = JSON.parse(localStorage.getItem("oken_chats")) || [];
let currentChatId = null;
let messages = [];

function notify(text) {
    toast.textContent = text;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function saveChats() {
    localStorage.setItem("oken_chats", JSON.stringify(chats));
}

function createChat() {
    currentChatId = Date.now();
    messages = [];

    chatArea.innerHTML = "";
    welcome.style.display = "block";

    renderHistory();
    setActive(homeBtn);
}

function setActive(button) {
    document.querySelectorAll(".nav-link").forEach(item => {
        item.classList.remove("active");
    });

    button?.classList.add("active");
}

function renderHistory() {
    historyList.innerHTML = "";

    if (chats.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "История пока пуста";
        empty.className = "empty-history";
        historyList.appendChild(empty);
        return;
    }

    chats.forEach(chat => {
        const button = document.createElement("button");

        button.className = "history-item";
        button.textContent = chat.title || "Новый чат";

        if (chat.id === currentChatId) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            openChat(chat.id);
        });

        historyList.appendChild(button);
    });
}

function openChat(id) {
    const chat = chats.find(item => item.id === id);

    if (!chat) return;

    currentChatId = id;
    messages = [...chat.messages];

    welcome.style.display = "none";
    chatArea.innerHTML = "";

    messages.forEach(message => {
        addMessage(message.role, message.content);
    });

    setActive(historyBtn);
    historyList.style.display = "block";
}

function addMessage(role, content) {
    const message = document.createElement("div");

    message.className =
        role === "user" ? "message user-message" : "message ai-message";

    const text = document.createElement("div");
    text.className = "message-text";
    text.textContent = content;

    message.appendChild(text);
    chatArea.appendChild(message);

    chatArea.scrollTop = chatArea.scrollHeight;
}

function saveCurrentChat() {
    let chat = chats.find(item => item.id === currentChatId);

    if (!chat) {
        chat = {
            id: currentChatId,
            title: "Новый чат",
            messages: [],
            date: new Date().toLocaleDateString()
        };

        chats.unshift(chat);
    }

    chat.messages = [...messages];

    const firstMessage = messages.find(item => item.role === "user");

    if (firstMessage) {
        chat.title = firstMessage.content.slice(0, 30);
    }

    saveChats();
    renderHistory();
}

async function sendMessage(content) {
    content = content.trim();

    if (!content) return;

    if (!currentChatId) {
        createChat();
    }

    welcome.style.display = "none";

    messages.push({
        role: "user",
        content: content
    });

    addMessage("user", content);

    messageInput.value = "";
    messageInput.style.height = "auto";

    saveCurrentChat();

    const loading = document.createElement("div");
    loading.className = "message ai-message";
    loading.textContent = "Oken is thinking...";
    chatArea.appendChild(loading);

    statusText.textContent = "Connecting to AI...";

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: messages.slice(-12)
            })
        });

        if (!response.ok) {
            throw new Error("Server error: " + response.status);
        }

        const data = await response.json();

        loading.remove();

        const answer =
            data.response ||
            data.message ||
            data.answer;

        if (!answer) {
            throw new Error("AI returned an empty response");
        }

        messages.push({
            role: "assistant",
            content: answer
        });

        addMessage("assistant", answer);

        saveCurrentChat();

        statusText.textContent =
            "AI Oken can make mistakes. Check important information.";

    } catch (error) {
        loading.remove();

        addMessage(
            "assistant",
            "Не удалось подключиться к AI. Проверь сервер и API."
        );

        statusText.textContent = "Connection error.";

        console.error(error);
    }
}

chatForm.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(messageInput.value);
});

messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        chatForm.requestSubmit();
    }
});

messageInput.addEventListener("input", () => {
    messageInput.style.height = "auto";
    messageInput.style.height =
        messageInput.scrollHeight + "px";
});

homeBtn.addEventListener("click", () => {
    createChat();
    historyList.style.display = "none";
});

newChatBtn.addEventListener("click", () => {
    createChat();
    historyList.style.display = "none";
    sidebar.classList.remove("open");
    notify("New chat created");
});

historyBtn.addEventListener("click", () => {
    setActive(historyBtn);
    historyList.style.display = "block";
    renderHistory();
});

settingsBtn.addEventListener("click", () => {
    setActive(settingsBtn);
    notify("Settings coming soon");
});

aboutBtn.addEventListener("click", () => {
    setActive(aboutBtn);
    notify("AI Oken - Your personal AI assistant");
});

keshulaBtn.addEventListener("click", () => {
    notify("Keshula uchun coming soon");
});

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");

    const isLight =
        document.body.classList.contains("light-theme");

    localStorage.setItem("oken_theme", isLight ? "light" : "dark");

    themeBtn.textContent = isLight ? "☾" : "☼";
});

menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

document.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
        const prompt = button.dataset.prompt;
        sendMessage(prompt);
    });
});

const savedTheme = localStorage.getItem("oken_theme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeBtn.textContent = "☾";
}

renderHistory();
