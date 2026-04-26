# Smart Election Guide Assistant – Pro (SEGA Pro)

## Problem Statement
Navigating the election process can be confusing, especially for first-time voters. Information about eligibility, registration, and the voting process is often scattered across multiple sources, making it difficult for individuals to know their exact status and what steps they need to take.

## Approach and Decision Logic
SEGA Pro is a fully frontend-based intelligent web application that guides users through a personalized voting journey. 
The application utilizes a decision tree to determine the user's voting status:
1. **Age Check**: Determines if the user is 18 or older. If not, explains eligibility criteria.
2. **First-Time Voter Check**: Tailors guidance based on whether the user is new to the process.
3. **Voter ID Check**: If the user lacks a Voter ID, it guides them through the registration process. If they have one, it outlines the actual voting steps.

## Features
- **Multi-Step User Flow**: Interactive state-based questioning.
- **Progress Dashboard**: Visual representation of the user's progress through the guide.
- **Election Journey Tracker**: Visual timeline (Eligibility → Registration → Verification → Voting → Results).
- **Chatbot Interface**: Natural conversational UI with quick reply buttons.
- **Context-Aware FAQ**: Keyword-based FAQ answering.
- **Smart Alerts**: Dynamic user notifications.
- **Google Charts Readiness Gauge**: Visual gauge powered by Google Visualization API.
- **Bonus Features**: Dark Mode Toggle, Mini Election Quiz, and Voice Input support.

## Google Services Integration

| Service | Purpose | Cost |
|---|---|---|
| **Google Translate** | Instantly translates the entire app for multi-language accessibility | Free, no API key |
| **Google Analytics (GA4)** | Tracks user engagement and sessions via Measurement ID | Free, public ID |
| **Google Charts** | Readiness Score gauge visualization (Visualization API) | Free, no API key |
| **Google Fonts** | Inter typeface for clean, modern typography | Free |
| **Firebase Hosting** | Recommended deployment platform (Spark plan) | Free tier |

> **Note:** No secret API keys are required. All Google services used are free-tier, keyless, or use public IDs (like GA4 Measurement IDs), making the project 100% safe for public GitHub repositories.

## How to Run
This project requires no backend or build tools. Simply open `index.html` in any modern web browser or host the files on a static server (like GitHub Pages, Firebase Hosting, or Vercel).

## Assumptions
- The legal voting age is assumed to be 18.
- The user's input is trustworthy for the purpose of the guide.
- The web browser supports modern CSS variables, Flexbox, and ES6 JavaScript.

## Future Improvements
- Localization/Multi-language support.
- Integration with external government APIs to fetch real-time registration status.

## Security Note
This project contains no sensitive API keys, tokens, or backend code. A `.gitignore` is provided to ensure common development IDE/environment files are not accidentally committed when hosted on a public GitHub repository.
