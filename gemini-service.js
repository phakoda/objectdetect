/**
 * Gemini Service - Handles all API communication with Google Gemini
 */
class GeminiService {
    constructor() {
        this.apiKey = localStorage.getItem('gemini_api_key') || '';
        this.model = 'gemini-2.5-flash'; // Latest flash model (Jan 2026) - fast and great for vision
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
    }

    setApiKey(key) {
        this.apiKey = key;
        localStorage.setItem('gemini_api_key', key);
    }

    /**
     * Core method to call Gemini API
     */
    async callGemini(parts) {
        if (!this.apiKey) {
            throw new Error('API Key is missing. Please set it in Settings.');
        }

        const url = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts }],
                    generationConfig: {
                        response_mime_type: "application/json",
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || 'Gemini API call failed');
            }

            const data = await response.json();
            
            // Validate response structure
            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                throw new Error('Unexpected response format from Gemini API');
            }
            
            const textResponse = data.candidates[0].content.parts[0].text;
            
            try {
                return JSON.parse(textResponse);
            } catch (parseError) {
                console.error('Failed to parse Gemini response:', textResponse);
                throw new Error('Failed to parse identification result. Please try again.');
            }
        } catch (error) {
            console.error('Gemini Service Error:', error);
            throw error;
        }
    }

    /**
     * Identify an object from a base64 image
     */
    async identifyObject(imageBase64) {
        const base64Data = imageBase64.split(',')[1];

        const prompt = `
            Analyze the main object in front of the camera.
            Identify it clearly. 
            
            Return ONLY a JSON object in this format:
            {
                "name": "Object Name",
                "description": "Short, clear description (1-2 sentences)",
                "confidence": "High" | "Medium" | "Low",
                "category": "Broad category (e.g., Electronics, Kitchenware, Tool)",
                "needsMoreInfo": boolean,
                "followUpQuestion": "If needsMoreInfo is true, ask a specific question to clarify (e.g., 'Bring it closer', 'Show the brand name', 'Turn it around'). If false, leave empty."
            }

            Conditions:
            - If you are NOT sure what it is at all, set needsMoreInfo to true.
            - If there are multiple objects, focus on the one centered or closest.
        `;

        const parts = [
            { text: prompt },
            {
                inline_data: {
                    mime_type: "image/jpeg",
                    data: base64Data
                }
            }
        ];

        return await this.callGemini(parts);
    }

    /**
     * Refine identification based on user follow-up answer or retry feedback (legacy method)
     */
    async refineIdentification(imageBase64, userMessage, type = 'followup') {
        if (type === 'followup') {
            return await this.askFollowUp(imageBase64, null, userMessage);
        } else {
            return await this.retryIdentification(imageBase64, userMessage);
        }
    }

    /**
     * Continue conversation with follow-up question answer
     */
    async askFollowUp(imageBase64, context, userResponse) {
        const base64Data = imageBase64.split(',')[1];

        const prompt = `
            Previously, I asked a question about this object. The user replied: "${userResponse}".
            Based on the image and this new information, identify the object clearly.
            
            Return ONLY a JSON object in this format:
            {
                "name": "Object Name",
                "description": "Short, clear description (1-2 sentences)",
                "confidence": "High" | "Medium" | "Low",
                "category": "Broad category (e.g., Electronics, Kitchenware, Tool)",
                "needsMoreInfo": boolean,
                "followUpQuestion": "If needsMoreInfo is true, ask a specific question. If false, leave empty."
            }
        `;

        const parts = [
            { text: prompt },
            {
                inline_data: {
                    mime_type: "image/jpeg",
                    data: base64Data
                }
            }
        ];

        return await this.callGemini(parts);
    }

    /**
     * Retry identification with user feedback
     */
    async retryIdentification(imageBase64, feedback) {
        const base64Data = imageBase64.split(',')[1];

        const prompt = `
            The user says I was wrong about identifying this object. They provided feedback: "${feedback}".
            Re-examine the image carefully and identify the object correctly based on their feedback.
            
            Return ONLY a JSON object in this format:
            {
                "name": "Object Name",
                "description": "Short, clear description (1-2 sentences)",
                "confidence": "High" | "Medium" | "Low",
                "category": "Broad category (e.g., Electronics, Kitchenware, Tool)",
                "needsMoreInfo": false,
                "followUpQuestion": ""
            }
        `;

        const parts = [
            { text: prompt },
            {
                inline_data: {
                    mime_type: "image/jpeg",
                    data: base64Data
                }
            }
        ];

        return await this.callGemini(parts);
    }
}

// Export as global
window.GeminiService = GeminiService;
