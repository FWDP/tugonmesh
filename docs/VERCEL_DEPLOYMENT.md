# Vercel deployment

1. Import the GitHub repository into Vercel and select the Next.js framework preset. Set the root to the repository root and use Node.js 24.x.
2. Use the committed lockfile. Set the install command to `npm ci` and set the build command to `npm run build`. Let Vercel manage Next.js output.
3. Deploy the feature branch to a Preview deployment. Verify `/`, `/demo?guide=1`, `/about`, and `/citizen` on that preview, then run the flood scenario and confirm the advisory appears in the same browser.
4. Use the production branch after review. The Next.js metadata emits noindex and nofollow directives.

The app requires no environment variables or backend projects. Updates persist on the current browser origin, so a Vercel preview starts with a fresh seed relative to localhost. The local production build and browser suite validate the repository build. A hosted deployment requires access to the target Vercel project.
