# Gemini Object Logger

A modern web application that uses Google's Gemini AI to identify objects through your camera, confirm identifications with the user, and log them to organized spreadsheets by session.

## Features

- **Live Camera Detection** - Real-time object identification using your device's camera
- **AI-Powered Recognition** - Powered by Google Gemini 2.5 Flash for fast and accurate object identification
- **Interactive Confirmation** - Confirm, retry, or provide feedback on identifications
- **Follow-up Questions** - Gemini asks clarifying questions when confidence is low
- **Session Management** - Organize detections into multiple sessions (e.g., "Grocery Inventory", "Tool Shed")
- **Quantity Tracking** - Automatically groups duplicate objects and tracks quantities
- **CSV Export** - Export session logs to Excel-compatible CSV files
- **Modern UI** - Beautiful glassmorphism design with smooth animations
- **Responsive** - Works seamlessly on desktop and mobile devices
- **Local Storage** - All data stored locally in your browser (no backend required)

## Quick Start

### Prerequisites

- A modern web browser with camera access (Chrome, Firefox, Safari, Edge)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Installation

1. Clone or download this repository:
```bash
git clone <repository-url>
cd objectdetect
```

2. Open `index.html` in your web browser, or serve it using a local server:

```bash
# Using Python 3
python3 -m http.server 8080

# Using Node.js (http-server)
npx http-server -p 8080

# Using PHP
php -S localhost:8080
```

3. Navigate to `http://localhost:8080` in your browser

### Setup

1. Click the Settings button in the top right
2. Paste your Gemini API key (get one from [Google AI Studio](https://aistudio.google.com/apikey))
3. Click Save Settings

## Usage

### Creating a Session

1. Click **New Session** button
2. Enter a session name (e.g., "Kitchen Inventory", "Office Supplies")
3. Click **Create Session**

### Identifying Objects

1. Allow camera access when prompted
2. Point your camera at an object
3. Click **Capture & Identify**
4. Review the identification result:
   - **Confirm & Log** - If correct, adds to your session
   - **Try Again** - If incorrect, provide feedback and retry
   - **Answer Follow-up** - If Gemini needs more info, answer the question

### Managing Logs

- View all logged objects in the **Session Logs** table
- Switch between sessions using the dropdown selector
- Delete individual entries using the delete button
- Export session data to CSV using **Export spreadsheet**

### Quantity Tracking

When you identify the same object multiple times, the app automatically:
- Groups them into a single entry
- Increments the quantity counter
- Shows a quantity badge in the table

## Project Structure

```
objectdetect/
├── index.html          # Main HTML structure
├── styles.css          # Glassmorphism styling
├── app.js              # Core application logic & orchestration
├── camera-module.js    # Camera capture handling
├── gemini-service.js   # Gemini API integration
└── session-manager.js  # Session & logging management
```

## Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+)
- **Styling**: CSS3 with Glassmorphism effects
- **AI**: Google Gemini 2.5 Flash API
- **Storage**: Browser localStorage
- **Camera**: MediaDevices API

## API Configuration

This app uses the **Gemini 2.5 Flash** model for object identification. The API key is stored securely in your browser's localStorage and never leaves your device.

### Getting a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Click **Create API Key**
4. Copy the key and paste it into the app's Settings

## Features in Detail

### Object Identification Flow

```
Capture Image → Send to Gemini → Receive Identification
    ↓
High Confidence? → Show Result → User Confirms/Retries
    ↓
Low Confidence? → Ask Follow-up → User Answers → Re-identify
```

### Session Data Structure

Sessions are stored in localStorage with the following structure:

```javascript
{
  "sessions": [
    {
      "id": "uuid",
      "name": "Session Name",
      "createdAt": "2026-01-05T16:17:00Z",
      "logs": [
        {
          "id": "uuid",
          "timestamp": "2026-01-05T16:20:00Z",
          "name": "Coffee Mug",
          "description": "Blue ceramic mug with handle",
          "category": "Kitchenware",
          "confidence": "High",
          "qty": 2
        }
      ]
    }
  ],
  "activeSessionId": "uuid"
}
```

## UI/UX Features

- **Glassmorphism Design** - Modern frosted glass effect panels
- **Smooth Animations** - State transitions and loading indicators
- **Responsive Layout** - Adapts to desktop and mobile screens
- **Dark Theme** - Easy on the eyes with gradient backgrounds
- **Keyboard Shortcuts** - Enter key support for all inputs
- **Modal Interactions** - Click outside or press Escape to close

## Privacy & Security

- **No Backend Required** - All processing happens client-side
- **Local Storage Only** - Your data never leaves your browser
- **API Key Security** - Keys stored locally, never transmitted except to Google's API
- **No Tracking** - No analytics or tracking scripts

## Troubleshooting

### Camera Not Working
- Ensure you've granted camera permissions in your browser
- Try refreshing the page
- Check if another application is using your camera

### API Errors
- Verify your API key is correct
- Check your internet connection
- Ensure you have API quota remaining

### Export Not Working
- Make sure you have at least one logged item
- Check browser download permissions
- Try a different browser

## Future Enhancements

- Backend server for secure API key management
- Cloud storage integration (Supabase, Firebase)
- Barcode/QR code scanning
- Bulk import from photo gallery
- Voice commands for hands-free operation
- Multi-language support
- Advanced filtering and search

## License

This project is open source and available under the MIT License.

