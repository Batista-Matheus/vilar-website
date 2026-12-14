# Vilar.ca

Next.js commercial site based on vilar-website at bc421fe8015b79f8df6decc79ec5f411c504cdba.

Use Node 22 and npm ci. Run npm run dev locally or npm run build and npm start on a Next.js host. Configure the server settings in .env.example for pilot requests before using the production form. Keep credentials on the server.

For the static presentation, run bash showcase.sh from the project root in a clean working copy and serve out/ at the domain root with directory indexes. This temporarily excludes the API route and restores it on exit. The form prepares a draft in the visitor’s email app. The embedded workspace and Lya voice scenarios use sample data. Speech input requires HTTPS or localhost, a compatible browser, and microphone permission.
