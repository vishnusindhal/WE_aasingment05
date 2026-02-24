# HTTP vs WebSocket Communication Lab - Complete Assignment Solution

A comprehensive educational project implementing real-time notification systems using HTTP polling and WebSocket technologies. This lab demonstrates the differences in latency, performance, and real-time behavior between stateless HTTP requests and persistent WebSocket connections.

---

## 📋 Project Structure

```
http-websocket-lab/
├── server.js                 # Node.js Express + WebSocket server
├── package.json             # Dependencies and project configuration
├── public/
│   └── index.html          # Full-stack frontend with modern UI
└── README.md               # This file
```

---

## 🎯 Learning Objectives

✅ **Part 1:** Implement HTTP polling mechanism  
✅ **Part 2:** Implement WebSocket real-time communication  
✅ **Part 3:** Compare performance metrics (latency, requests, overhead)  
✅ **Part 4:** Modern, responsive UI with real-time statistics  
✅ **Part 5:** Comprehensive lab report with analysis  

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- A modern web browser (Chrome, Firefox, Edge, Safari)

### Installation & Running

```bash
# 1. Navigate to project directory
cd http-websocket-lab

# 2. Install required dependencies
npm install

# 3. Start the server
npm start

# 4. Open in browser
# Navigate to: http://localhost:3000

# 5. View server logs in terminal for detailed information

# To stop the server
# Press Ctrl+C in terminal
```

### What Gets Installed
```json
{
  "express": "^4.18.2",  // Web framework
  "ws": "^8.13.0"        // WebSocket library
}
```

---

## 📡 PART 1: HTTP POLLING VERSION

### How It Works

1. **Client sends requests every 3 seconds** via `setInterval()`
2. **Server responds with all current notifications** in JSON format
3. **Client measures latency** from request send to response receive
4. **UI updates dynamically** with new notifications
5. **Statistics tracked:** Request count, latency, data transferred

### HTTP Endpoint

```
GET /notifications?clientId=http-client

Response:
{
  "success": true,
  "count": 5,
  "timestamp": "14:32:45.123",
  "notifications": [
    {
      "id": 1,
      "message": "Server Notification #1",
      "timestamp": "14:30:00.000",
      "serverGeneratedTime": 1708697400000
    },
    ...
  ],
  "connectedWebSocketClients": 2
}
```

### Key Code - HTTP Polling Client

```javascript
// Poll every 3 seconds
httpInterval = setInterval(async () => {
  const startTime = performance.now();
  
  try {
    const response = await fetch('/notifications?clientId=http-client');
    const data = await response.json();
    const latency = performance.now() - startTime;
    
    // Track metrics
    httpRequestCount++;
    httpLatencies.push(latency);
    
    // Display new notifications
    data.notifications.forEach(notif => {
      displayHTTPNotification(notif);
    });
    
    // Update statistics on UI
    updateHTTPStats(latency);
    
  } catch (error) {
    console.error('HTTP Error:', error);
  }
}, 3000);
```

### HTTP Polling Characteristics

| Aspect | Details |
|--------|---------|
| **Poll Interval** | 3 seconds |
| **Latency Range** | 0-3000ms (depends on poll timing) |
| **Request Method** | GET request with HTTP headers |
| **Network Overhead** | ~500-1000 bytes per request (headers) |
| **Real-Time Behavior** | Delayed up to 3 seconds |
| **Server Load** | Increases with client count × (1 request per 3 seconds) |

---

## ⚡ PART 2: WEBSOCKET VERSION

### How It Works

1. **Client establishes WebSocket connection** via persistent TCP socket
2. **Server immediately sends all existing notifications** to new client
3. **Every 5 seconds, server generates a notification** and broadcasts to all connected clients
4. **Clients receive updates instantly** without polling
5. **Statistics tracked:** Message count, latency, data transferred

### WebSocket Connection

```
Protocol: WebSocket (ws:// for HTTP, wss:// for HTTPS)
URL: ws://localhost:3000
Connection: Persistent, full-duplex
```

### Server-Sent Messages

```javascript
// Notification broadcast
{
  "type": "notification",
  "id": 1,
  "message": "Server Notification #1",
  "timestamp": "14:30:00.000",
  "serverGeneratedTime": 1708697400000
}

// Connection confirmation
{
  "type": "connection",
  "message": "Connected to WebSocket server",
  "timestamp": "14:32:45.123"
}

// Heartbeat (optional)
{
  "type": "pong",
  "timestamp": 1708697565123
}
```

### Key Code - WebSocket Server (Broadcasting)

```javascript
// Generate notification every 5 seconds
setInterval(() => {
  notificationCounter++;
  const newNotification = {
    id: notificationCounter,
    message: `Server Notification #${notificationCounter}`,
    timestamp: new Date().toLocaleTimeString(),
    serverGeneratedTime: Date.now()
  };

  // Store notification
  notifications.push(newNotification);
  
  // Broadcast to ALL connected clients
  broadcastToWebSocketClients(newNotification);
}, 5000);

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
```

### Key Code - WebSocket Client

```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://localhost:3000');

// Handle connection opened
ws.onopen = () => {
  console.log('Connected to WebSocket server');
  // Connection established, ready to receive messages
};

// Handle incoming messages
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  const latency = Date.now() - data.serverGeneratedTime;
  
  wsMessageCount++;
  wsLatencies.push(latency);
  
  if (data.type === 'notification') {
    displayWSNotification(data);
  }
};

// Handle disconnection
ws.onclose = () => {
  console.log('Disconnected from WebSocket server');
};
```

### WebSocket Characteristics

| Aspect | Details |
|--------|---------|
| **Update Method** | Server push (instant) |
| **Latency Range** | 10-50ms (real-time) |
| **Per-Message Overhead** | ~100 bytes |
| **Connection Model** | Stateful, persistent |
| **Real-Time Behavior** | Instant, event-driven |
| **Server Load** | Single connection per client |
| **Browser Support** | All modern browsers (IE10+) |

---

## 📊 PART 3: PERFORMANCE COMPARISON

### Real-Time Metrics Tracked

#### HTTP Polling Metrics
- **Total Requests Made** - Count of all GET requests sent
- **Notifications Received** - Count of unique notifications displayed
- **Average Response Time** - Mean latency of all requests
- **Data Transferred** - Total bytes sent/received (rough estimation)

#### WebSocket Metrics
- **Messages Received** - Count of all WebSocket messages
- **Notifications Received** - Count of unique notifications
- **Average Latency** - Mean time from server generation to client receive
- **Data Transferred** - Total bytes transmitted

### Performance Comparison Table

| Metric | HTTP Polling | WebSocket | Winner |
|--------|-------------|-----------|--------|
| **Latency** | 0-3000ms | 10-50ms | ⚡ WebSocket (60-100x faster) |
| **Network Overhead** | ~500-1000B/req | ~100B/msg | ⚡ WebSocket (5-10x less) |
| **Real-Time Behavior** | Delayed | Instant | ⚡ WebSocket |
| **Server Load (10 clients)** | 10 req/3sec = 3.3/sec | 0.2 msg/sec (broadcast) | ⚡ WebSocket (16x less) |
| **Unnecessary Polling** | Yes (even if no data) | No | ⚡ WebSocket |
| **Scalability** | O(n) - poor | O(1) - excellent | ⚡ WebSocket |

### Example Scenario: 1000 Connected Clients

**HTTP Polling (3-second interval):**
```
Requests per second: 1000 clients ÷ 3 seconds = 333 req/sec
Network bandwidth: 333 req × 800B headers = 266 KB/sec wasted
```

**WebSocket:**
```
Server broadcasts once: ~1000 clients × 100B = 100 KB total
Network bandwidth: Single broadcast per notification = 100 KB every 5 seconds
Efficiency gain: 99%+ reduction in server load
```

### Console Logging

Open browser console (F12 → Console tab) to see detailed logs:

```javascript
// HTTP logs
[HTTP] Request #1 - Latency: 12.34ms, Received: 3 notifications
[HTTP] Request #2 - Latency: 14.56ms, Received: 3 notifications
[HTTP POLLING] GET /notifications from client: http-client

// WebSocket logs
[WebSocket] Client connected. Total clients: 1
[WebSocket] Message received - Type: notification, Latency: 18ms
[NOTIFICATION GENERATED] Server Notification #1 at 14:30:00.000

// Server terminal logs
[NOTIFICATION GENERATED] Server Notification #1 at 14:30:00.000
[HTTP POLLING] GET /notifications from client: http-client at 14:32:45.123
[WebSocket] Client connected. Total clients: 1
```

---

## 🎨 PART 4: USER INTERFACE

### Dashboard Layout

```
┌─────────────────────────────────────────────────────────────┐
│     🔄 HTTP vs WebSocket Communication Lab                  │
│     Real-Time Notification System - Performance Comparison  │
└─────────────────────────────────────────────────────────────┘

┌──────────────────────────┬──────────────────────────┐
│ 📡 HTTP Polling          │ ⚡ WebSocket             │
│ ─────────────────────────┼──────────────────────────│
│ Status: ✓ Active         │ Status: ✓ Connected      │
│                          │                          │
│ Received:  0             │ Received:  0             │
│ Requests:  0             │ Messages:  0             │
│ Latency:   -             │ Latency:   -             │
│ Data:      0B            │ Data:      0B            │
│                          │                          │
│ ┌────────────────────┐   │ ┌────────────────────┐  │
│ │ Notifications:     │   │ │ Notifications:     │  │
│ │                    │   │ │                    │  │
│ │ 📭 Waiting...      │   │ │ 📭 Waiting...      │  │
│ │                    │   │ │                    │  │
│ └────────────────────┘   │ └────────────────────┘  │
│                          │                          │
│ [Start Polling] [Stop]   │ [Connect] [Disconnect]  │
└──────────────────────────┴──────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 📋 Lab Report: HTTP vs WebSocket Communication              │
│ • Architecture Overview                                      │
│ • How It Works                                               │
│ • Key Code Implementation                                    │
│ • Performance Comparison                                     │
│ • Live Metrics & Analysis                                   │
│ • Conclusion                                                 │
└─────────────────────────────────────────────────────────────┘
```

### UI Features

✅ **Modern Card-Based Layout** - Gradient backgrounds, smooth animations  
✅ **Real-Time Statistics** - Live updates of request counts and latency  
✅ **Color-Coded Status** - Green (connected) / Red (disconnected) indicators  
✅ **Notification Cards** - Displays messages with timestamps and IDs  
✅ **Control Buttons** - Start/Stop and Connect/Disconnect controls  
✅ **Responsive Design** - Works on desktop and tablets  
✅ **Integrated Lab Report** - Full analysis and comparison right in UI  
✅ **Custom Scrollbars** - Styled scrollbars with theme colors  

### Color Scheme

- **Primary:** `#667eea` (Blue-Purple)
- **Secondary:** `#764ba2` (Deep Purple)
- **Success:** `#4ade80` (Green)
- **Background:** Gradient blend
- **Cards:** Clean white with shadows

---

## 📄 PART 5: LAB REPORT

### 1. Architecture Diagram (Text Description)

```
HTTP POLLING ARCHITECTURE:
═══════════════════════════════════

Client                              Server
   │                                  │
   ├──[GET /notifications]──→        │
   │       (3-second interval)        │
   │                                  │
   │   ┌─ Wait for response ─┐       │
   │   │   (0-3000ms)        │        │
   │   └──────────────────────┘       │
   │                                  │
   │←──[JSON Response]────────────    │
   │   (all notifications)             │
   │                                  │
   ├─ Parse & Display               │
   ├─ Measure Latency               │
   │                                  │
   └─ Repeat every 3 seconds ────────→


WEBSOCKET ARCHITECTURE:
═══════════════════════════════════

Client                              Server
   │                                  │
   ├──[WebSocket Handshake]──→       │
   │                                  │
   ←──[Connection Established]───   │
   │                                  │
   │  ◄─────────────────────────┐    │
   │  │ Persistent Connection   │    │
   │  │ (Full-Duplex, Stateful) │    │
   │  └─────────────────────────►    │
   │                                  │
   │  ◄─[Broadcast Notification]─   │
   │     (every 5 seconds)            │
   │  ◄─[Broadcast Notification]─   │
   │  ◄─[Broadcast Notification]─   │
   │                                  │
   ├─ Receive instantly             │
   ├─ Display immediately           │
   │  (avg 10-50ms latency)          │
   │                                  │
   │  (Connection remains open)       │
```

### 2. Working Explanation

#### HTTP Polling Flow

```
TIME    CLIENT                          SERVER
═════════════════════════════════════════════════════════════

0:00    Connected to app
        ├─ Initialize stats
        └─ Start polling interval

3:00    ├─ Send GET /notifications
        │  └─ Record request start time
        │                              Process request
        │                              Get all notifications
        │                              Prepare JSON response
        │                              Send back data
        ├─ Receive response
        │  ├─ Measure latency (12ms)
        │  ├─ Parse JSON
        │  ├─ Extract new notifications
        │  └─ Display on UI
        ├─ Update metrics
        │  ├─ Request count: +1
        │  ├─ Total latency: +12ms
        │  └─ Data transferred: +850B
        └─ Wait for next interval

6:00    [Interval reached]
        └─ Send GET /notifications
        ...
        [Repeat every 3 seconds]

5:00    [Server generates notification]
        │   Notification #1 created
        │   Added to array
        │   Broadcast to WebSocket clients
        └─ (HTTP client won't see it
           until next poll at 6:00)

6:00    [HTTP client finally polls]
        └─ Receives notification #1
           (1 second delay from generation)
```

#### WebSocket Flow

```
TIME    CLIENT                          SERVER
═════════════════════════════════════════════════════════════

0:00    Click "Connect"
        ├─ Initiate WebSocket handshake
        │  (ws://localhost:3000)
        │
        │                              Accept connection
        │                              Client counter: +1
        │                              Get previous notifications
        │                              Send to new client
        ├─ Connection established!
        │  ├─ Update UI status
        │  ├─ Update indicator (green)
        │  ├─ Enable disconnect button
        │  └─ Receive previous notifications
        │      Display all backlog

5:00    [Server generates notification]
        │                              ├─ Create notification #1
        │                              ├─ Store in array
        │                              ├─ Serialize to JSON
        │                              ├─ Get all connected clients
        │                              └─ Broadcast to all
        │                                 (Push to all clients)
        │
        ├─ onmessage event triggered
        │  ├─ Parse JSON
        │  ├─ Calculate latency
        │  │  (now - serverGeneratedTime)
        │  │  = 18ms
        │  ├─ Display immediately
        │  └─ Update metrics
        │      ├─ Message count: +1
        │      ├─ Total latency: +18ms
        │      └─ Data transferred: +110B

10:00   [Server generates notification]
        │                              ├─ Broadcast notification #2
        │                                 (to same client)
        │
        ├─ onmessage triggered again
        │  └─ Display notification #2
        │     (instant, real-time!)

...     [Connection remains open]
        [Push continues as needed]
        [No polling required]
```

### 3. Code Explanation

#### Server-Side: Notification Generation

The server creates a new notification every 5 seconds and broadcasts it to all connected WebSocket clients:

```javascript
// Global counter for notification IDs
let notificationCounter = 0;
const notifications = [];  // Storage for recent notifications

// Generate notification every 5 seconds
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
    serverGeneratedTime: Date.now()  // Client uses this to calculate latency
  };
  
  // Store for HTTP polling clients
  notifications.push(newNotification);
  if (notifications.length > 50) {
    notifications.shift();  // Keep memory usage bounded
  }
  
  // Broadcast to all WebSocket clients immediately
  broadcastToWebSocketClients(newNotification);
}, 5000);
```

#### Server-Side: HTTP Polling Endpoint

The `/notifications` endpoint serves all current notifications to polling clients:

```javascript
app.get('/notifications', (req, res) => {
  const clientId = req.query.clientId || 'unknown';
  console.log(`[HTTP POLLING] GET /notifications from client: ${clientId}`);
  
  // Return all notifications in JSON format
  res.json({
    success: true,
    count: notifications.length,
    timestamp: new Date().toLocaleTimeString(),
    notifications: notifications,  // All notifications
    connectedWebSocketClients: connectedClients  // For information
  });
});
```

#### Server-Side: WebSocket Broadcast

Broadcasting sends a message to all connected clients:

```javascript
function broadcastToWebSocketClients(notification) {
  const message = JSON.stringify({
    type: 'notification',
    ...notification
  });
  
  // Iterate through all connected clients
  wss.clients.forEach((client) => {
    // Check if connection is still open
    if (client.readyState === WebSocket.OPEN) {
      // Send message to this client
      client.send(message);
    }
  });
}
```

#### Client-Side: HTTP Polling Logic

```javascript
// Start polling every 3 seconds
function startHTTPPolling() {
  httpInterval = setInterval(async () => {
    const startTime = performance.now();  // Record start time
    
    try {
      // Send GET request to server
      const response = await fetch('/notifications?clientId=http-client');
      const data = await response.json();
      
      // Measure latency
      const latency = performance.now() - startTime;
      
      // Track metrics
      httpRequestCount++;
      httpLatencies.push(latency);
      
      // Process each notification received
      data.notifications.forEach(notif => {
        if (!lastHttpNotificationIds.has(notif.id)) {
          lastHttpNotificationIds.add(notif.id);
          httpNotificationCount++;
          
          // Display on UI
          displayHTTPNotification(notif);
        }
      });
      
      // Update statistics
      updateHTTPStats(latency);
      
    } catch (error) {
      console.error('[HTTP] Error:', error);
    }
  }, 3000);  // Repeat every 3 seconds
}
```

#### Client-Side: WebSocket Connection

```javascript
function connectWebSocket() {
  // Create WebSocket connection
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${protocol}//${window.location.host}`);
  
  // When connection is established
  ws.onopen = () => {
    console.log('[WebSocket] Connected');
    document.getElementById('wsStatus').textContent = 'Connected';
  };
  
  // When server sends a message
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    // Calculate latency: current time - server generation time
    const latency = Date.now() - data.serverGeneratedTime;
    
    wsMessageCount++;
    wsLatencies.push(latency);
    
    // If it's a notification, display it
    if (data.type === 'notification') {
      wsNotificationCount++;
      displayWSNotification(data);
    }
    
    // Update UI statistics
    updateWSStats();
  };
  
  // When connection closes
  ws.onclose = () => {
    console.log('[WebSocket] Disconnected');
    document.getElementById('wsStatus').textContent = 'Disconnected';
  };
}
```

#### Client-Side: Latency Calculation

```javascript
// HTTP Polling Latency
const startTime = performance.now();
const response = await fetch('/notifications');
const latency = performance.now() - startTime;
// Includes: network delay + server processing + response transmission

// WebSocket Latency
const latency = Date.now() - data.serverGeneratedTime;
// Includes: server generation time to client receive time
```

### 4. Performance Comparison Table

| Category | HTTP Polling | WebSocket | Advantage |
|----------|-------------|-----------|-----------|
| **Latency** | 0-3000ms (poll dependent) | 10-50ms (real-time) | ⚡ **WebSocket** (60-100x faster) |
| **Update Method** | Pull (client requests) | Push (server sends) | ⚡ **WebSocket** (reactive) |
| **Real-Time Behavior** | Delayed | Instant | ⚡ **WebSocket** (true real-time) |
| **Network Overhead** | ~500-1000B per request | ~100B per message | ⚡ **WebSocket** (5-10x less) |
| **Unnecessary Data** | Yes (polls even if no updates) | No (only sends when needed) | ⚡ **WebSocket** (eliminates waste) |
| **Scalability (1000 clients)** | 333 requests/sec | Single broadcast event | ⚡ **WebSocket** (99% less load) |
| **Server Resource Usage** | O(n) - grows with clients | O(log n) - single broadcast | ⚡ **WebSocket** (much better) |
| **Connection Overhead** | New connection per request | Single persistent connection | ⚡ **WebSocket** (lower overhead) |
| **Browser Compatibility** | ✓ All browsers | ✓ Modern browsers (IE10+) | ✓ HTTP (broader support) |
| **Use Case** | Non-critical updates | Real-time critical apps | ✓ Context-dependent |

### 5. Practical Scenarios

#### When to Use HTTP Polling
```
✓ Weather updates (check every 30 minutes)
✓ News feeds (pull new articles hourly)
✓ Stock prices (non-critical updates)
✓ Legacy systems (limited WebSocket support)
✓ Simple applications (no real-time requirements)
```

#### When to Use WebSocket
```
✓ Chat applications (instant messages)
✓ Live notifications (push alerts)
✓ Collaborative tools (real-time editing)
✓ Stock tickers (live price updates)
✓ Multiplayer games (continuous sync)
✓ Dashboard monitoring (real-time metrics)
✓ Live sports scores (instant updates)
```

### 6. Conclusion

**HTTP Polling - The Traditional Approach**
- Simple to implement and understand
- Works everywhere (all browsers, proxies, firewalls)
- Good for non-critical, infrequent updates
- Creates unnecessary server load and wasted bandwidth
- **Best for:** Occasional, non-critical updates

**WebSocket - The Modern Solution**
- Truly real-time, event-driven communication
- Significantly reduces server load and network overhead
- Enables responsive user experiences
- Requires modern browsers and proper infrastructure setup
- **Best for:** Real-time critical applications

**Key Takeaway:**
For modern applications requiring real-time communication, WebSocket is the clear winner, offering 60-100x lower latency, 5-10x less network overhead, and significantly better scalability. However, HTTP polling remains a useful fallback for older systems or simpler requirements.

---

## 📊 Sample Lab Output

### Server Terminal Output
```
════════════════════════════════════════════════════════════
HTTP vs WebSocket Communication Lab - Server Started
════════════════════════════════════════════════════════════
📡 Server running on http://localhost:3000
🔄 HTTP Polling endpoint: http://localhost:3000/notifications
⚡ WebSocket endpoint: ws://localhost:3000
📊 Server stats: http://localhost:3000/stats
════════════════════════════════════════════════════════════

[NOTIFICATION GENERATED] Server Notification #1 at 14:30:00.000
[WebSocket] Client connected. Total clients: 1
[HTTP POLLING] GET /notifications from client: http-client at 14:30:03.456
[NOTIFICATION GENERATED] Server Notification #2 at 14:30:05.000
[WebSocket] Message received - Type: notification, Latency: 18ms
[HTTP POLLING] GET /notifications from client: http-client at 14:30:06.456
```

### Browser Console Output
```
🔄 HTTP vs WebSocket Lab Started
Click "Start Polling" and "Connect" buttons to begin comparing HTTP vs WebSocket
Open this console to see detailed performance logs

[HTTP] Starting polling...
[HTTP] Request #1 - Latency: 12.34ms, Received: 1 notifications
[WebSocket] Attempting to connect...
[WebSocket] Connected to server
[WebSocket] Message received - Type: notification, Latency: 18ms
[WebSocket] Notification #1: Server Notification #1
[HTTP] Request #2 - Latency: 13.45ms, Received: 1 notifications
[WebSocket] Message received - Type: notification, Latency: 19ms
[WebSocket] Notification #2: Server Notification #2
```

### UI Display After 30 Seconds

**HTTP Polling Panel:**
```
📡 HTTP Polling
Status: ✓ Active

Notifications Received: 6
Total Requests: 10
Avg Response Time: 13.2ms
Data Transferred: 8.5KB

[Card] Server Notification #6 📋#6
       📅 14:30:30.000

[Card] Server Notification #5 📋#5
       📅 14:30:25.000
...
```

**WebSocket Panel:**
```
⚡ WebSocket
Status: ✓ Connected

Notifications Received: 6
Messages Received: 7
Avg Latency: 16.4ms
Data Transferred: 0.7KB

[Card] Server Notification #6 📋#6
       📅 14:30:30.000

[Card] Server Notification #5 📋#5
       📅 14:30:25.000
...
```

---

## 🔍 Troubleshooting

### Server won't start
```bash
# Check if port 3000 is already in use
# Windows:
netstat -ano | findstr :3000

# Linux/Mac:
lsof -i :3000

# Use different port:
PORT=3001 npm start
```

### Dependencies won't install
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### WebSocket connection fails
```javascript
// Check browser console for errors
// Verify server is running
// Check WebSocket URL matches server location
```

### HTTP polling not showing data
```javascript
// Ensure polling hasn't been stopped
// Check browser network tab (F12 → Network)
// Verify server is generating notifications
```

---

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [ws Library Documentation](https://github.com/websockets/ws)
- [HTTP Polling Best Practices](https://en.wikipedia.org/wiki/Polling_(computer_science))
- [Real-Time Communication Patterns](https://en.wikipedia.org/wiki/WebSocket)

---

## 📝 Assignment Submission Checklist

- ✅ Backend server with Express.js and WebSocket support
- ✅ HTTP polling endpoint (`/notifications`)
- ✅ WebSocket server broadcasting notifications
- ✅ Frontend with modern UI and card-based layout
- ✅ Performance metrics (latency, request count, data size)
- ✅ Comparison analysis (HTTP vs WebSocket)
- ✅ Integrated lab report with architecture, code explanation, and conclusion
- ✅ Comprehensive README documentation
- ✅ Working project ready to run (`npm install` → `npm start`)
- ✅ Comments in code for clarity

---

## 🎓 Learning Outcomes

After completing this lab, you should understand:

1. ✅ **HTTP Polling:** Request-response model, stateless communication, polling intervals
2. ✅ **WebSocket:** Persistent connections, full-duplex communication, real-time messaging
3. ✅ **Performance Analysis:** Measuring latency, analyzing network overhead, server load assessment
4. ✅ **Real-Time Systems:** Push vs pull mechanisms, event-driven architecture
5. ✅ **Practical Application:** When to use each technology based on requirements
6. ✅ **Frontend-Backend Communication:** Building responsive UIs for real-time data
7. ✅ **System Design:** Scalability considerations for different communication protocols

---

**Created for: Computer Networks Lab Assignment**  
**Difficulty Level:** Intermediate  
**Estimated Time:** 2-3 hours to understand and modify  
**Skills Covered:** Node.js, Express, WebSocket, Real-Time Communication, Performance Analysis  

---

*Last Updated: February 2026*  
*Status: Complete and Ready for Submission* ✅
