<div align="center">

<img src="public/logo.webp" alt="Ali Books logo" width="110"/>

# 🌐 Ali Books — Landing Page

**The front door of Ali Books.**
A clean, fast website that introduces the app and lets anyone download it in one click.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

### [⬇️ Download Ali Books for Android](https://github.com/regifabian/alibooks/releases/latest/download/Ali-Books.apk)

</div>

---

## ✨ What is this?

This is the **marketing website** of the Ali Books project. It explains what the app does, shows what it looks like, and gives visitors a **direct download link** for the Android APK.

| Part | What it does |
|---|---|
| 📱 **alibooks** | The Android app for customers |
| 🛠️ **alibooks-admin** | The web dashboard for the store owner |
| 🌐 **alibooks-landingpage** *(this repo)* | This website |

---

## 🧩 Page Sections

The whole site is one smooth-scrolling page:

| # | Section | What's inside |
|---|---|---|
| 1 | 🧭 **Navbar** | Quick links to each section |
| 2 | 🚀 **Hero** | Headline, download button and a phone mockup |
| 3 | ⭐ **Highlights** | A short strip of key selling points |
| 4 | 🎯 **Features** | 8 main features of the app |
| 5 | 🪜 **How It Works** | 4 easy steps, from download to checkout |
| 6 | 📱 **Screenshots** | 3 phone mockups of the app |
| 7 | ⬇️ **Download** | Download button + how to install an APK |
| 8 | ❓ **FAQ** | Common questions and answers |
| 9 | 📌 **Footer** | Links and copyright |

🎨 **Design:** green, grey and white theme with the **Poppins** font. Sections animate in as you scroll.

---

## 🛠️ Tech Stack

- **[Next.js](https://nextjs.org)** (App Router) + **React** + **TypeScript**
- **[Tailwind CSS](https://tailwindcss.com)** for styling
- No database or API keys needed. The site is fully static. ✅

---

## 📁 Project Structure

```
alibooks-landingpage/
├── app/
│   ├── layout.tsx          # Fonts, metadata, page shell
│   ├── page.tsx            # All page sections and their text
│   ├── globals.css         # Global styles
│   └── icon.png            # Browser tab icon
├── components/
│   ├── site.ts             # ⚙️ Version number & download links (edit here!)
│   ├── PhoneMockup.tsx     # Phone frame used in Hero & Screenshots
│   ├── Reveal.tsx          # Scroll-in animation
│   └── icons.tsx           # SVG icons
└── public/                 # Images (logo, …)
```

---

## 🚀 Getting Started

### 1. What you need
- [Node.js](https://nodejs.org) 20 or newer

### 2. Install and run

```bash
npm install
npm run dev
```

Open **http://localhost:3000** in your browser. 🎉

### 3. Build for production

```bash
npm run build
npm run start
```

---

## 📦 Releasing a New App Version

The download button always points to the **latest GitHub Release** of the [`alibooks`](https://github.com/regifabian/alibooks) repo, so you never have to change the link.

1. Build the APK in the `alibooks` project: `flutter build apk --release`
2. Rename the file to exactly **`Ali-Books.apk`** ⚠️ *(the name must match, or the link breaks)*
3. In the [`alibooks`](https://github.com/regifabian/alibooks) repo on GitHub, open **Releases** → **Draft a new release**
4. Fill in a **tag** (for example `v1.0.1`), attach `Ali-Books.apk`, and publish
5. Update `version` in [`components/site.ts`](components/site.ts) so the website shows the new number

```ts
// components/site.ts
export const site = {
  name: "Ali Books",
  version: "1.0.0",   // 👈 change this
  ...
};
```

---

## 📜 Available Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Check the code with ESLint |

---

<div align="center">

Made with 💚 for **Ali Books**

</div>
