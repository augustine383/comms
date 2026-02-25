# **App Name**: ConvertoBot AI

## Core Features:

- Unipile Webhook Listener & State Manager: Receives and processes inbound WhatsApp messages via Unipile webhooks, managing conversation states and user tracking for each lead.
- Configurable Auto-Greeting & Qualification Flow: Sends immediate, structured greetings and leads users through a customizable qualification process using interactive options based on industry configuration.
- AI-Assisted Configuration Tool: A generative AI tool to assist administrators in creating and refining industry-specific question sets and lead scoring rules based on prompts or example data.
- Rule-Based Lead Scoring Engine: Automatically assigns a seriousness score (High, Medium, Low) to leads based on configurable criteria and user responses captured during qualification.
- High-Intent Admin Alert System: Notifies designated administrators instantly via Unipile (WhatsApp or other channels) when a high-intent lead is identified.
- Automated Follow-Up Engine: Schedules and dispatches a sequence of customizable follow-up messages to inactive leads, ceasing when a response is received.
- SQLite Data Storage & Management: Securely stores all lead information, conversation states, and configuration data in an SQLite database for lightweight, file-based persistence.

## Style Guidelines:

- Primary color: A professional and trustworthy deep blue (#336399) to convey reliability and efficiency.
- Background color: A subtle, desaturated light blue-grey (#EEF2F7) providing a clean and calm canvas.
- Accent color: A vibrant, clear cyan (#39BBDB) to highlight key actions and provide visual dynamism, analogous to the primary blue.
- Headline font: 'Poppins' (sans-serif) for a modern, geometric, and precise look that aligns with technological efficiency.
- Body font: 'Inter' (sans-serif) for high legibility and a neutral, objective feel suitable for detailed conversational content.
- Utilize simple, outline-style icons that are clear and universally understood, emphasizing functionality and speed. Think modern communication and automation symbols.
- Implement a clean, spacious layout with a focus on conversational flow. Utilize clear card-based components for lead details and configuration settings, ensuring easy readability on mobile and desktop.
- Incorporate subtle, functional animations for feedback, such as loading indicators for messages and smooth transitions when navigating between different lead statuses or configuration options.