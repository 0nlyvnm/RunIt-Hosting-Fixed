## Packages
framer-motion | Page transitions, countdown animations, and premium visual feedback
react-dropzone | Drag and drop file uploading for the hosting dashboard
lucide-react | Icons for the UI

## Notes
- App is fully RTL (Arabic). Using Tailwind logical properties (ms-, me-, ps-, pe-) to ensure proper layout.
- Authentication relies on GitHub OAuth via standard redirect to `/api/auth/github/login` (or similar backend route, using `/auth/github` as requested).
- File uploads expect a standard FormData submission.
- The 30-second creation simulation is handled purely in the frontend for UX purposes before showing the active dashboard.
