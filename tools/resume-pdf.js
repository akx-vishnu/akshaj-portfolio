/* Prints resume.html to "Resume - Akshaj V Nair.pdf" with the installed Chrome (or CHROME=path). */
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const root = path.join(__dirname, "..");
const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => p && fs.existsSync(p));
if (!chrome) throw new Error("Chrome not found. Set CHROME to its path.");
const out = path.join(root, "Resume - Akshaj V Nair.pdf");
execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--print-to-pdf=" + out, pathToFileURL(path.join(root, "resume.html")).href], { stdio: "ignore" });
console.log("wrote", out, Math.round(fs.statSync(out).size / 1024) + " KB");
