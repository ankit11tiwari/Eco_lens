# **App Name**: Green Map

## Core Features:

- Interactive Map View: Display a full-screen Leaflet map centered on the user's current location, showcasing environmental data and points of interest.
- Pollution Report Initiative: Provide a prominent floating action button to trigger a modal for submitting new pollution reports, ensuring easy access.
- Photo Upload for Reports: Allow users to upload images of pollution incidents, with secure storage in Firebase Storage.
- AI Pollution Analysis Tool: Utilize Gemini Vision API via Firebase Cloud Functions as a tool to analyze uploaded images and classify types of pollution to aid reporting accuracy.
- Report Data Management: Store all pollution report details, including photo references and AI analysis, in Firestore for persistent record-keeping and retrieval.
- Basic Nature Spot Discovery: Mark and display user-contributed or predefined 'nature spots' and past clean-up areas directly on the interactive map.

## Style Guidelines:

- Color Palette: A light scheme, evocative of natural light and growth.
- Primary color: Fresh Green (#4ABF26). A lively and reassuring green, representing nature and environmental action.
- Background color: Subtle Off-White Green (#E6ECE2). A highly desaturated green base to provide a clean and calming backdrop.
- Accent color: Vibrant Chartreuse (#CFDD51). A bright, attention-grabbing yellow-green for interactive elements and highlights, suggesting a call to action or important notifications.
- Body and Headline font: 'Inter' (sans-serif) for its modern, clear, and highly legible appearance, suitable for diverse information display.
- Utilize 'Lucide React' for a clean and consistent icon set, emphasizing environmental actions, mapping, and reporting symbols.
- Adopt a map-first layout, with UI elements as overlays. Employ floating action buttons and modals for efficient user interaction without obstructing the main map view.
- Implement subtle animations for map interactions, button presses, and modal transitions to enhance user feedback and overall experience fluidity.