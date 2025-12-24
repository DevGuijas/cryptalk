const socket = io();

let currentUser = null;

const loginContainer = document.getElementById('loginContainer');
const chatContainer = document.getElementById('chatContainer');
const userRoleDisplay = document.getElementById('userRole');
const form = document.getElementById('form');
const input = document.getElementById('input');
const imageInput = document.getElementById('imageUpload');
const messages = document.getElementById('messages');

// Emoji Toggle:
const emojiToggle = document.getElementById('emojiToggle');
const emojiPanel = document.getElementById('emojiPanel');
const inputField = document.getElementById('input');

function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                currentUser = data.username.trim();
                userRoleDisplay.textContent = currentUser;
                loginContainer.style.display = 'none';
                chatContainer.style.display = 'flex';
                socket.emit('requestHistory');
            } else {
                alert('Login inválido!');
            }
        });
}

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const text = input.value.trim();
    if (text) {
        socket.emit('chatMessage', {
            username: currentUser,
            text
        });
        input.value = '';
        emojiPanel.style.display = 'none';
    }

    if (imageInput.files.length > 0) {
        const file = imageInput.files[0];
        const formData = new FormData();

        formData.append('image', file);
        formData.append('username', currentUser);

        fetch('/upload', {
            method: 'POST',
            body: formData
        })
            .then(() => {
                // 🚫 NÃO emitir socket aqui
                // O backend já faz io.emit('chatMessage')
                imageInput.value = '';
            })
            .catch(err => {
                console.error('Erro ao enviar imagem:', err);
            });
    }
});

socket.on('chatMessage', (msg) => addMessage(msg));
socket.on('chatHistory', (history) => {
    if (!currentUser) return;
    history.forEach(msg => addMessage(msg));
});

const notificationSound = new Audio('/notification.mp3');

function shouldPlayNotification(senderUser) {
    return document.hidden && senderUser !== currentUser;
}

function addMessage(msg) {
    const item = document.createElement('li');

    item.classList.add(
        msg.username === currentUser ? 'message-self' : 'message-other'
    );

    item.innerHTML = `<strong>${msg.username}:</strong> `;

    if (msg.text) item.innerHTML += msg.text;
    if (msg.image) {
        item.innerHTML += `<br><img src="${msg.image}" style="max-width:100%; border-radius:8px;">`;
    }

    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;

    if (shouldPlayNotification(msg.username)) {
        notificationSound.play().catch(() => {});
    }
}

emojiToggle.addEventListener('click', () => {
    emojiPanel.style.display =
        emojiPanel.style.display === 'none' ? 'block' : 'none';
});

// Inserir emoji ao clicar:
emojiPanel.addEventListener('click', (e) => {
    if (e.target.tagName === 'SPAN') {
        inputField.value += e.target.textContent;
        inputField.focus();
    }
});