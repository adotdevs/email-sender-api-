import express from "express";
import path from "path";
import multer from "multer";

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

const __dirname = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, "$1");

// Static panel UI
app.use(express.static(path.join(__dirname, "public")));

// Simple mail send proxy -> https://emailspoofing.org/api/v1/mail/send
// Accepts multipart/form-data (for optional attachment)
app.post("/api/send", upload.single("attachment"), async (req, res) => {
  const {
    licenseKey,
    senderName,
    from,
    to,
    subject,
    message,
    replyMail
  } = req.body || {};

  if (!licenseKey || !from || !to) {
    res.status(400).json({ status: "error", error: "licenseKey, from, to are required" });
    return;
  }

  try {
    const form = new FormData();
    form.set("license", licenseKey);
    form.set("senderName", senderName || "");
    form.set("senderEmail", from);
    form.set("subject", subject || "");
    form.set("reciever", to);
    form.set("message", message || "");
    form.set("reply", replyMail || from);

    if (req.file && req.file.buffer) {
      const blob = new Blob([req.file.buffer], {
        type: req.file.mimetype || "application/octet-stream"
      });
      form.set("attachment", blob, req.file.originalname || "attachment.bin");
    }

    const upstreamRes = await fetch("https://emailspoofing.org/api/v1/mail/send", {
      method: "POST",
      headers: {
        authorization: `Bearer ${licenseKey}`
        // content-type is set automatically for FormData
      },
      body: form
    });

    const text = await upstreamRes.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }

    res.status(upstreamRes.status).json(json);
  } catch (err) {
    res.status(502).json({ status: "error", error: String(err?.message || err) });
  }
});

// SPA fallback
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const port = process.env.PORT ? Number(process.env.PORT) : 3002;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${port}`);
});

