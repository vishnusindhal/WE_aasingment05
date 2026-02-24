// ============================================================
// HTTP vs WebSocket Communication Lab - Backend Server
// Real-Time Notification System
// ============================================================

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

// Initialize Express app and HTTP server
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

// ============================================================
// PART 1: HTTP POLLING SETUP
// ============================================================

// Storage for notifications (simulating a database)
let notificationCounter = 0;
const notifications = [];

// Generate new notification every 5 seconds
setInterval(() => {
  notificationCounter++;
  const timestamp = new Date().toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    fractionalSecondDigits: 3
  });
  
  const newNotification = {
    id: notificationCounter,
    message: `Server Notification #${notificationCounter}`,
    timestamp: timestamp,
    serverGeneratedTime: Date.now()
  };
  
  notifications.push(newNotification);
  
  // Keep only last 50 notifications to prevent memory overflow
  if (notifications.length > 50) {
    notifications.shift();
  }
  
  // Log on server
  console.log(`[NOTIFICATION GENERATED] ${newNotification.message} at ${timestamp}`);
  
  // Broadcast to all connected WebSocket clients
  broadcastToWebSocketClients(newNotification);
}, 5000);

// ============================================================
// PART 2: WebSocket SETUP
// ============================================================

const wss = new WebSocket.Server({ server });

// Track connected clients
let connectedClients = 0;

wss.on('connection', (ws) => {
  connectedClients++;
  console.log(`[WebSocket] Client connected. Total clients: ${connectedClients}`);
  
  // Send connection confirmation
  ws.send(JSON.stringify({
    type: 'connection',
    message: 'Connected to WebSocket server',
    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false })
  }));
  
  // Send all previous notifications to new client
  notifications.forEach(notif => {
    ws.send(JSON.stringify({
      type: 'notification',
      ...notif
    }));
  });
  
  // Handle messages from client
  ws.on('message', (data) => {
    console.log(`[WebSocket] Received: ${data}`);
    try {
      const message = JSON.parse(data);
      if (message.type === 'ping') {
        ws.send(JSON.stringify({
          type: 'pong',
          timestamp: Date.now()
        }));
      }
    } catch (e) {
      console.error('Error parsing WebSocket message:', e);
    }
  });
  
  // Handle disconnection
  ws.on('close', () => {
    connectedClients--;
    console.log(`[WebSocket] Client disconnected. Total clients: ${connectedClients}`);
  });
  
  // Handle errors
  ws.on('error', (error) => {
    console.error('[WebSocket] Error:', error);
  });
});

// Function to broadcast notification to all connected WebSocket clients
function broadcastToWebSocketClients(notification) {
  const message = JSON.stringify({
    type: 'notification',
    ...notification
  });
  
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// ============================================================
// EXPRESS MIDDLEWARE & ROUTES
// ============================================================

// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// ============================================================
// PART 1: HTTP POLLING ENDPOINT
// ============================================================

/**
 * GET /notifications
 * Returns all current notifications in JSON format
 * This endpoint is polled by the HTTP client every 3 seconds
 */
app.get('/notifications', (req, res) => {
  const clientId = req.query.clientId || 'unknown';
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  console.log(`[HTTP POLLING] GET /notifications from client: ${clientId} at ${timestamp}`);
  
  // Respond with current notifications and metadata
  res.json({
    success: true,
    count: notifications.length,
    timestamp: timestamp,
    notifications: notifications,
    connectedWebSocketClients: connectedClients
  });
});

/**
 * GET /stats
 * Returns server statistics
 */
app.get('/stats', (req, res) => {
  res.json({
    totalNotifications: notificationCounter,
    currentNotificationsStored: notifications.length,
    connectedWebSocketClients: connectedClients,
    serverTime: new Date().toLocaleTimeString('en-US', { hour12: false })
  });
});

// Root route - serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'Server is running',
    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false })
  });
});

// ============================================================
// SERVER INITIALIZATION
// ============================================================

server.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('HTTP vs WebSocket Communication Lab - Server Started');
  console.log('='.repeat(60));
  console.log(`📡 Server running on http://localhost:${PORT}`);
  console.log(`🔄 HTTP Polling endpoint: http://localhost:${PORT}/notifications`);
  console.log(`⚡ WebSocket endpoint: ws://localhost:${PORT}`);
  console.log(`📊 Server stats: http://localhost:${PORT}/stats`);
  console.log('='.repeat(60));
  console.log('Press CTRL+C to stop the server\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n[SERVER] Shutting down gracefully...');
  server.close(() => {
    console.log('[SERVER] Server closed');
    process.exit(0);
  });
});
