/**
 * Camera Module - Handles all camera-related operations
 */
class CameraModule {
    constructor(videoElementId, canvasElementId) {
        this.video = document.getElementById(videoElementId);
        this.canvas = document.getElementById(canvasElementId);
        this.stream = null;
    }

    /**
     * Initialize camera with default settings (alias for initCamera)
     */
    async init() {
        return this.initCamera();
    }

    /**
     * Initialize camera with default settings
     */
    async initCamera() {
        try {
            const constraints = {
                video: {
                    facingMode: 'environment', // Prefer back camera on mobile
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = this.stream;

            return true;
        } catch (error) {
            console.error('Error accessing camera:', error);
            alert('Could not access camera. Please ensure you have granted permission.');
            return false;
        }
    }

    /**
     * Capture the current frame as a Base64 string (image/jpeg)
     */
    captureFrame() {
        if (!this.stream) return null;

        const context = this.canvas.getContext('2d');

        // Match canvas dimensions to video
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;

        // Draw video frame to canvas
        context.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);

        // Convert to Base64
        // We use JPEG for better compression/smaller payload to Gemini API
        return this.canvas.toDataURL('image/jpeg', 0.8);
    }

    /**
     * Stop the camera stream
     */
    stop() {
        this.stopCamera();
    }

    /**
     * Stop the camera stream (alias for stop)
     */
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.video.srcObject = null;
            this.stream = null;
        }
    }
}

// Export as global for simplicity in vanilla JS
window.CameraModule = CameraModule;
