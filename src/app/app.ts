import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import configureSockets from "./sockets.js";
import http from "http";
import apiRouter from "../routes/index.js";
import bodyParser from "body-parser";
import "../utils/queue/messageQueue.js";
import "../utils/queue/queue.js";
import { initAdWorker } from "../utils/queue/queue.js";
import { initMessageWorker } from "../utils/queue/messageQueue.js";
// Resto del código de tu servidor

//import passport from "passport";
//import initializePassport from "../config/passport.config";

export function createApp() {
  const app = express(); // Initialize Express application
  const server = http.createServer(app); // Create the HTTP server with the Express app

  // CORS configuration
  const corsOptions = {
    origin: "*", // Allow all origins, adjust for production
    optionSuccessStatus: 200, // Default success status
  };
  app.use(cors(corsOptions)); // Enable CORS with the defined options

  // Configure Socket.IO
  const io = new Server(server, {
    cors: {
      origin: "*", // For production, specify a particular domain
    },
  });

  // Initialize Socket.IO for messages
  initMessageWorker(io);
  // Initialize Socket.IO for ads
  initAdWorker(io);
  // Pass `io` to socket configuration
  configureSockets(io);

  // Setup JSON and URL-encoded data parsers
  app.use(express.json()); // Parse incoming JSON requests

  app.use(bodyParser.urlencoded({ extended: true })); // Parse URL-encoded data

  // Middleware to add `io` to the request object
  app.use((req, res, next) => {
    req.io = io; // Extend `req` object with `io`
    next();
  });

  // Initialize Passport (Authentication, if required)
  //initializePassport();
  //app.use(passport.initialize()); // Initialize Passport authentication middleware

  // Initialize routes
  apiRouter(app); // Set up routes for the API

  return { app, server }; // Return the app and server instances
}
