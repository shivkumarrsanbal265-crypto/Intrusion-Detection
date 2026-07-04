const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const nodemailer = require("nodemailer");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
const mongoUrl = "mongodb://localhost:27017";
const dbName = "security";
let db;
let logsCollection;

MongoClient.connect(mongoUrl)
  .then((client) => {
    console.log("✅ Connected to MongoDB");
    db = client.db(dbName);
    logsCollection = db.collection("logs");
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Failed:", err);
    process.exit(1);
  });

// 📧 SETUP NODEMAILER EMAIL SYSTEM
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "gaguu30052005@gmail.com",
    pass: "csls qlbs bvct whif",
  },
});

// Prevent Gmail from instantly blocking us for spamming 50 emails a second
const emailedIPs = new Set();

app.post("/log", async (req, res) => {
  console.log("Received:", req.body);

  const { ip, status } = req.body;

  await logsCollection.insertOne({
    ip,
    status,
    time: new Date(),
  });

  // 🔥 FIRE EMAIL ALERT IF A PERMANENT BLOCK HAPPENS
  if (status === "PERMANENTLY_BLOCKED" && !emailedIPs.has(ip)) {
    emailedIPs.add(ip); // Mark that we emailed evaluating this IP so it doesn't spam

    const currentTime = new Date().toLocaleString();
    
    const mailOptions = {
      from: "gaguu30052005@gmail.com",
      to: "gaguu30052005@gmail.com",
      subject: "🚨 THREAT BLOCKED: IP Security Alert",
      text: `THREAT BLOCKED\n\nOur intrusion detection system has successfully blocked a security threat.\n\nBlocked IP: ${ip}\nTime: ${currentTime}\n\nThe threat has been neutralized and no further action is required.`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Security Alert</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            
            body {
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              line-height: 1.6;
              color: #374151;
              background-color: #f9fafb;
              margin: 0;
              padding: 20px;
            }
            
            .container {
              max-width: 600px;
              margin: 0 auto;
              background: #ffffff;
              border-radius: 12px;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
              overflow: hidden;
            }
            
            .header {
              background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
              color: white;
              padding: 20px 16px;
              text-align: center;
            }
            
            .header h1 {
              margin: 0;
              font-size: 20px;
              font-weight: 700;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 8px;
            }
            
            .alert-icon {
              font-size: 24px;
              animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.7; }
            }
            
            .content {
              padding: 24px 20px;
            }
            
            .alert-box {
              background: #fee2e2;
              border: 2px solid #dc2626;
              border-radius: 8px;
              padding: 16px;
              margin-bottom: 24px;
              text-align: center;
            }
            
            .alert-title {
              font-size: 16px;
              font-weight: 600;
              color: #991b1b;
              margin: 0;
            }
            
            .details-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 20px;
              margin: 32px 0;
            }
            
            .detail-card {
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 12px;
              padding: 20px;
              text-align: center;
              transition: all 0.2s ease;
            }
            
            .detail-card:hover {
              background: #ffffff;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            }
            
            .detail-label {
              font-size: 12px;
              font-weight: 600;
              color: #6b7280;
              text-transform: uppercase;
              letter-spacing: 0.8px;
              margin-bottom: 12px;
            }
            
            .detail-value {
              font-size: 20px;
              font-weight: 700;
              color: #111827;
              font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
            }
            
            .ip-address {
              color: #dc2626;
              background: #fee2e2;
              padding: 8px 12px;
              border-radius: 8px;
              border: 1px solid #fecaca;
            }
            
            .status-badge {
              background: #111827;
              color: white;
              padding: 8px 16px;
              border-radius: 8px;
              font-size: 14px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            
            .success-message {
              background: #dcfce7;
              border: 2px solid #16a34a;
              border-radius: 12px;
              padding: 24px;
              text-align: center;
              margin-top: 32px;
            }
            
            .success-title {
              font-size: 18px;
              font-weight: 700;
              color: #166534;
              margin: 0 0 8px 0;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 8px;
            }
            
            .success-text {
              font-size: 16px;
              color: #15803d;
              margin: 0;
            }
            
            .footer {
              background: #f9fafb;
              padding: 24px;
              text-align: center;
              border-top: 1px solid #e5e7eb;
            }
            
            .footer-logo {
              font-size: 18px;
              font-weight: 700;
              color: #374151;
              margin-bottom: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 8px;
            }
            
            .footer-meta {
              font-size: 12px;
              color: #6b7280;
              font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
            }
            
            @media (max-width: 600px) {
              .details-grid {
                grid-template-columns: 1fr;
              }
              
              .container {
                margin: 10px;
                border-radius: 8px;
              }
              
              .content {
                padding: 24px 16px;
              }
              
              .header {
                padding: 24px 16px;
              }
              
              .header h1 {
                font-size: 24px;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>
                <span class="alert-icon">🚨</span>
                THREAT BLOCKED
              </h1>
            </div>
            
            <div class="content">
              <div class="alert-box">
                <div class="alert-title">Threat Blocked</div>
              </div>
              
              <div class="details-grid">
                <div class="detail-card">
                  <div class="detail-label">Blocked IP Address</div>
                  <div class="detail-value ip-address">${ip}</div>
                </div>
                
                <div class="detail-card">
                  <div class="detail-label">Action Taken</div>
                  <div class="detail-value">
                    <span class="status-badge">BLOCKED</span>
                  </div>
                </div>
                
                <div class="detail-card">
                  <div class="detail-label">Detection Time</div>
                  <div class="detail-value" style="font-size: 16px;">${currentTime}</div>
                </div>
                
                <div class="detail-card">
                  <div class="detail-label">Threat Level</div>
                  <div class="detail-value" style="color: #dc2626;">HIGH</div>
                </div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log("❌ Email Failed (Check your App Password or Internet!):", error.message);
        emailedIPs.delete(ip); // Let it try again if it failed
      } else {
        console.log("✅ CRITICAL ALERT EMAIL SENT!: " + info.response);
      }
    });
  }

  res.send("Saved");
});

app.get("/logs", async (req, res) => {
  const logs = await logsCollection
    .find({})
    .sort({ _id: -1 })
    .toArray();
  res.json(logs);
});

// Block IP endpoint
app.post("/block/:ip", async (req, res) => {
  try {
    const ip = req.params.ip;
    
    // Add to blocked IPs collection
    const blockedCollection = db.collection("blockedIPs");
    await blockedCollection.updateOne(
      { ip: ip },
      { 
        $set: { 
          ip: ip, 
          blockedAt: new Date(),
          blockedBy: "manual"
        } 
      },
      { upsert: true }
    );
    
    // Update all logs for this IP to PERMANENTLY_BLOCKED
    await logsCollection.updateMany(
      { ip: `/${ip}` },
      { $set: { status: "PERMANENTLY_BLOCKED" } }
    );
    
    console.log(`🔒 IP ${ip} manually blocked`);
    res.json({ success: true, message: `IP ${ip} blocked successfully` });
  } catch (error) {
    console.error("Error blocking IP:", error);
    res.status(500).json({ success: false, message: "Failed to block IP" });
  }
});

// Unblock IP endpoint
app.post("/unblock/:ip", async (req, res) => {
  try {
    const ip = req.params.ip;
    
    // Remove from blocked IPs collection
    const blockedCollection = db.collection("blockedIPs");
    await blockedCollection.deleteOne({ ip: ip });
    
    // Update all PERMANENTLY_BLOCKED logs for this IP to NORMAL
    await logsCollection.updateMany(
      { ip: `/${ip}`, status: "PERMANENTLY_BLOCKED" },
      { $set: { status: "NORMAL" } }
    );
    
    console.log(`🔓 IP ${ip} manually unblocked`);
    res.json({ success: true, message: `IP ${ip} unblocked successfully` });
  } catch (error) {
    console.error("Error unblocking IP:", error);
    res.status(500).json({ success: false, message: "Failed to unblock IP" });
  }
});

// Get blocked IPs list
app.get("/blocked", async (req, res) => {
  try {
    const blockedCollection = db.collection("blockedIPs");
    const blockedIPs = await blockedCollection.find({}).toArray();
    res.json(blockedIPs);
  } catch (error) {
    console.error("Error fetching blocked IPs:", error);
    res.status(500).json({ success: false, message: "Failed to fetch blocked IPs" });
  }
});

app.listen(3001, () => console.log("Server running on port 3001"));