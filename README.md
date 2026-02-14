# PDF Smart Summarizer

![Version](https://img.shields.io/badge/version-2.1-orange.svg?style=flat-square)
![Model](https://img.shields.io/badge/AI-Llama_3.3_via_Groq-red.svg?style=flat-square)
![Status](https://img.shields.io/badge/status-active-success.svg?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green.svg?style=flat-square)

> **Now Powered by Groq!** ⚡
> A lightning-fast, browser-based app to summarize massive PDFs using **Llama 3.3 Versatile**. Features a beautiful "Reader Mode" for distraction-free consumption.

---

## ✨ Features

- **🚀 Instant Summarization**: Built with **Groq's Llama 3.3 70B** API for near-instant analysis.
- **📖 Reader Mode**: A clean, fullscreen interface designed for focus. Customize fonts, themes (Dark/Sepia), and spacing.
- **📂 Local Processing**: Extracts text directly in your browser using `pdf.js`. No file uploads to third-party servers* (*except for the AI text processing).
- **📶 Offline First**: Works offline thanks to PWA Service Worker caching.
- **⚡ Super Fast**: Intelligent chunking allows processing of long documents in seconds.

## 🛠️ Quick Start

This is a static web application. You just need a simple HTTP server to run it.

### Prerequisites
- A modern browser (Chrome, Edge, Firefox).
- Python (pre-installed on most systems) OR Node.js.
- **A Free Groq API Key** (See [GUIDE.md](GUIDE.md)).

### 1. Launch the Server

**Using Python:**
```bash
# Run this in the project folder
python -m http.server
```

**Using Node:**
```bash
npx http-server .
```

### 2. Open the App
Go to: `http://localhost:8000`

### 3. Configure API Key
The app uses the Groq API. You need a free key to use the AI features.
👉 **[Read the API Key Guide (GUIDE.md)](GUIDE.md)** for instructions.

---

## 🎨 Customization

The app allows deep customization of the reading experience:

| Feature | Description |
| :--- | :--- |
| **Theme** | Switch between **Light**, **Sepia** (warm), and **Dark** modes. |
| **Typography** | Adjust font size (12px - 32px) and line height. |
| **Colors** | Pick a custom accent color for headings. |
| **Length** | Choose between Short, Medium, or Detailed summaries. |

## 📦 Project Structure

```
/
├── index.html      # Main Single Page Application (SPA)
├── app.js          # Core logic (PDF extraction + Summarization)
├── style.css       # Custom animations and global styles
├── logo.svg        # App Icon
├── sw.js           # Service Worker for offline capabilities
├── GUIDE.md        # How to get your API key
└── README.md       # This file
```

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## 📄 License

This project is licensed under the **MIT License**.
