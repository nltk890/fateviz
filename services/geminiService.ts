import { GoogleGenAI, Type } from "@google/genai";
import { Layer, LayerType } from "../types";

const createClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.error("API_KEY is missing");
        return null;
    }
    return new GoogleGenAI({ apiKey });
};

export const generateTheme = async (prompt: string): Promise<Layer[] | null> => {
    const ai = createClient();
    if (!ai) return null;

    const systemInstruction = `
    You are a creative visual designer for a music visualizer app.
    Based on the user's description (mood, genre, or visual style), generate a list of layers (Background, Particles, Text).
    Return ONLY valid JSON matching the provided schema.
    Ensure colors are hex codes.
    Be creative with particle counts, speeds, and reactivity.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            type: { type: Type.STRING, enum: ["BACKGROUND", "PARTICLES", "TEXT"] },
                            name: { type: Type.STRING },
                            visible: { type: Type.BOOLEAN },
                            reactivity: { type: Type.NUMBER },
                            // Background props
                            color: { type: Type.STRING },
                            opacity: { type: Type.NUMBER },
                            blur: { type: Type.NUMBER },
                            scale: { type: Type.NUMBER },
                            // Particle props
                            count: { type: Type.NUMBER },
                            shape: { type: Type.STRING, enum: ["circle", "square", "line", "star"] },
                            colorMode: { type: Type.STRING, enum: ["solid", "rainbow", "frequency"] },
                            minSize: { type: Type.NUMBER },
                            maxSize: { type: Type.NUMBER },
                            speed: { type: Type.NUMBER },
                            direction: { type: Type.STRING, enum: ["up", "down", "spread", "random"] },
                            blending: { type: Type.STRING, enum: ["source-over", "lighter", "screen"] },
                            // Text props
                            content: { type: Type.STRING },
                            fontFamily: { type: Type.STRING },
                            fontSize: { type: Type.NUMBER },
                            x: { type: Type.NUMBER },
                            y: { type: Type.NUMBER },
                            isOutline: { type: Type.BOOLEAN },
                            shadowBlur: { type: Type.NUMBER },
                            shadowColor: { type: Type.STRING }
                        },
                        required: ["type", "name", "visible", "reactivity"]
                    }
                }
            }
        });

        if (response.text) {
            const rawLayers = JSON.parse(response.text);
            // Post-process to add IDs and default missing fields safely
            return rawLayers.map((l: any, index: number) => ({
                ...l,
                id: `ai-layer-${index}-${Date.now()}`,
                image: null // AI cannot generate images directly here, just configs
            })) as Layer[];
        }
        return null;
    } catch (error) {
        console.error("Error generating theme:", error);
        return null;
    }
};
