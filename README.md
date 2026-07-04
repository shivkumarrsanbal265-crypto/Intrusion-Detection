# 🔐 Intrusion Detection System

A full-stack intrusion detection system with Java backend, Node.js API, MongoDB database, and React dashboard.

---

## 📁 Project Structure:
```
IntrusionDetection/
├── backend-java/          ← Java IDS Engine (RSA+AES encryption)
│   ├── classes/          ← Compiled .class files (organized!)
│   └── *.java            ← Source files (clean!)
├── backend-node/          ← Node.js API + MongoDB
│   ├── server.js
│   └── package.json
└── frontend/              ← React Dashboard
    ├── src/
    └── package.json
```

---

## 🚀 Quick Start (4 Terminals):

### Terminal 1: MongoDB + Node.js Backend
```bash
# Make sure MongoDB is running first
mongosh  # Test connection

# Start Node.js
cd backend-node
node server.js
```
✅ Should show: `✅ Connected to MongoDB` and `Server running on port 3001`

---

### Terminal 2: Java Server
```bash
cd backend-java

# First time or after changes:
javac -d classes *.java

# Run server:
java -cp classes Server
```

⚠️ **Important:** Use `java -cp classes Server` NOT `java Server.java`

✅ Should show: `Network Security Server running on port 5000...`

---

### Terminal 3: Attack Client
```bash
cd backend-java
java -cp classes Client
```

✅ Should show: `🚀 Starting Advanced Hybrid-Encrypted Attack Simulation...`

---

### Terminal 4: React Dashboard (Optional)
```bash
cd frontend
npm start
```
Opens at `http://localhost:3000`

---

## ✨ Features:

### Security:
- 🔐 **Hybrid Encryption**: RSA (2048-bit) + AES (128-bit)
- 🛡️ **Intrusion Detection**: Real-time attack pattern recognition
- ⛔ **IP Blocking**: Temporary (3 sec) and Permanent blocking
- 📊 **Attack Tracking**: Monitors request frequency and patterns

### Architecture:
- ☕ **Java Server**: Handles encryption and intrusion detection
- 🟢 **Node.js API**: Logs data to MongoDB, sends email alerts
- 🍃 **MongoDB**: Stores all security logs
- ⚛️ **React Dashboard**: Real-time visualization

---

## 📊 How It Works:

1. **Client** sends rapid requests (simulating attack)
2. **Java Server** detects attack patterns (>2 requests in 3 seconds)
3. **First Detection**: Temporary block (3 seconds)
4. **After 4 Strikes**: Permanent block
5. **Node.js** logs everything to MongoDB
6. **Email Alert** sent on permanent block
7. **React Dashboard** shows live data

---

## 🔧 Maintenance:

### Recompile Java after changes:
```bash
cd backend-java
javac -d classes *.java
```

### Clean compiled files:
```bash
cd backend-java
rmdir /s /q classes
mkdir classes
```

### Clear MongoDB logs:
```bash
mongosh
use security
db.logs.deleteMany({})
```

### Reinstall Node modules:
```bash
cd backend-node
npm install
```

---

## 📝 Important Notes:

### ✅ DO:
- Compile with `javac -d classes *.java` after changes
- Run with `java -cp classes Server` 
- Keep .class files in classes/ folder
- Start Node.js before Java server

### ❌ DON'T:
- Add `package` declarations to Java files
- Run `java Server.java` (wrong - use `java -cp classes Server`)
- Forget to compile after changes
- Commit .class files to git

---

## 🎯 Expected Behavior:

### Attack Wave 1:
- Requests 1-2: ✅ Normal
- Requests 3-4: 🔴 Attack detected (Strike 1/4)
- IP temporarily blocked

### Waves 2-4:
- Same pattern, strike count increases

### Wave 5:
- ⛔ IP permanently blocked
- 📧 Email alert sent
- All future requests rejected

---

## 🐛 Troubleshooting:

### "EOFException" errors:
```bash
# Restart Java Server
cd backend-java
java -cp classes Server
```

### "Cannot find module 'mongodb'":
```bash
cd backend-node
npm install
```

### "No Data" in dashboard:
```bash
# Start Node.js backend
cd backend-node
node server.js
```

### Java compilation errors:
```bash
# Make sure no package declarations exist
# Recompile
cd backend-java
javac -d classes *.java
```

---

## 📚 Documentation:

- `README.md` - Main project documentation
- `backend-java/COMMANDS.md` - Quick command reference
- `MONGODB_SETUP.md` - MongoDB installation guide

---

## 🎉 Success Indicators:

✅ MongoDB connected
✅ Node.js on port 3001
✅ Java Server on port 5000
✅ Client sends requests successfully
✅ Server detects attacks
✅ Dashboard shows logs
✅ Email alerts working

---

**Made with ☕ Java, 🟢 Node.js, 🍃 MongoDB, and ⚛️ React**
