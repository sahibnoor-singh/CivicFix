# CivicFix web preview

Open index.html in a modern browser. This is a frontend prototype: reports are stored in the current browser only and are not sent to a server. It does not provide accounts, shared reports, officer/worker actions, or the existing Java application's data. Do not use it for actual civic complaints.

The existing desktop application and its database remain separate. A public deployment needs a real backend, authentication and role authorization, persistent storage and an approach to handling proof images. Never expose the desktop demo passwords or its unsalted SHA-256 hashes on the internet.

GitHub Pages can serve these static files once a GitHub repository and Pages are configured. AWS can host a backend, but availability and cost depend on the account, services and usage; no free tier provides unlimited resources. The AWS CLI and GitHub CLI credentials on this machine were invalid at the time of inspection.
