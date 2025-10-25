import express from 'express';
import http from 'http'; //para crear el servidor por fuera
import {engine} from 'express-handlebars';
import {Server} from 'socket.io';
import viewsRouter from './routes/views.router.js';

const app = express(); //todas las funcionalidades de express
const server = http.createServer(app); //se le pasa la app para q express siga teniendo el control sobre el servidor

//manejador websocket io 
const io = new Server(server);

app.use(express.static("public"));

//handlebars config
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", "./src/views");

//persistencia en memoria de los mensajes del chat
const messages = [];

//webscokets config desde el servidor
io.on("connection", (socket)=>{ //socket hace alusion a cada conexion
    //emitimos el historial de mensajes
    socket.emit("message history", messages);

    console.log("Nuevo cliente conectado " + socket.id);

    //capturamos lo que llega del cliente
    socket.on("new message", (data)=>{ //en data llegan todos los atributos desde el cliente
        messages.push(data);
        //retransmision de datos
        io.emit("broadcast new message", data);
    });

    //enviamos info al cliente desde el servidor
    // socket.emit("welcome", {greeting:"bienvenidos a nuestro chat"});
});

//endpoints
app.use("/", viewsRouter);

server.listen(8080,()=>{
    console.log("Servidor iniciado correctamente");
})