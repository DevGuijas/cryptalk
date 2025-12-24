
const express = require('express');
const http = require('http');
const path = require('path');
const multer = require('multer');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let messages = [];

const users = {
    Guilherme: "1234",
    Sara: "1234"
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/uploads'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (users[username] && users[username] === password) {
        res.json({ success: true, username });
    } else {
        res.json({ success: false });
    }
});

app.post('/upload', upload.single('image'), (req, res) => {
    const username = req.body.username || 'Desconhecido';
    const imageUrl = '/uploads/' + req.file.filename;
    const msg = { username, image: imageUrl };
    messages.push(msg);
    io.emit('chatMessage', msg);
    res.json({ success: true, imageUrl });
});


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

io.on('connection', (socket) => {
    socket.on('chatMessage', (msg) => {
        messages.push(msg);
        io.emit('chatMessage', msg);
    });

    socket.on('requestHistory', () => {
        socket.emit('chatHistory', messages);
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Cryptalk running on port ${PORT}`);
});
