import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { Question, StudyGuideContent } from "../types";

const apiKey = process.env.API_KEY;

if (!apiKey) {
    console.warn("ADVERTENCIA: API Key no encontrada en process.env.API_KEY. La aplicación no funcionará correctamente. Asegúrate de configurarla en tu entorno de despliegue (Netlify/Vercel) o archivo .env.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key-to-prevent-crash' });

const modelName = 'gemini-3-flash-preview'; // Optimized for speed and quality in this task

export const fetchStudyGuide = async (topic: string, contextFile?: { data: string, mimeType: string } | null): Promise<StudyGuideContent> => {
  if (!apiKey) throw new Error("API Key no configurada.");

  let prompt = `
    Genera una guía de estudio concisa pero profunda sobre el tema: "${topic}" para el examen EGEL Plus MERCA.
    
    Estructura requerida (en formato Markdown):
    1. **Concepto Clave**: Definición operativa.
    2. **Aplicación Práctica**: Un ejemplo de cómo se aplica esto en una empresa real.
    3. **Enfoque CENEVAL**: ¿Cómo suele preguntar el examen sobre esto? (Errores comunes, trampas).
    4. **Puntos Críticos**: 3 bullets que el estudiante debe memorizar o entender sí o sí.
    
    Mantén el tono profesional y enfocado a la toma de decisiones.
  `;

  if (contextFile) {
    prompt += `
    \n\nINSTRUCCIONES ADICIONALES DE CONTEXTO:
    Se ha adjuntado un documento de referencia (PDF/Texto). 
    1. TU PRIORIDAD ABSOLUTA es extraer la información de este documento para definir el concepto y los puntos críticos.
    2. Si el documento contiene información específica sobre "${topic}", úsala para llenar las secciones de la guía.
    3. Si el documento NO menciona el tema, indícalo explícitamente al inicio diciendo "Nota: Este tema no se encontró en el documento cargado, se usará conocimiento general." y procede a generarlo con tu conocimiento base.
    `;
  }

  const parts: any[] = [{ text: prompt }];
  
  // Attach file if present
  if (contextFile) {
    parts.push({
      inlineData: {
        mimeType: contextFile.mimeType,
        data: contextFile.data
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return {
      title: topic,
      content: response.text || "No se pudo generar el contenido."
    };
  } catch (error) {
    console.error("Error fetching study guide:", error);
    throw new Error("Error al generar la guía de estudio.");
  }
};

export const fetchQuizQuestions = async (
  topic: string, 
  count: number = 5, 
  difficulty: string = 'tipo CENEVAL',
  contextFile?: { data: string, mimeType: string } | null
): Promise<Question[]> => {
  if (!apiKey) throw new Error("API Key no configurada.");

  // Determine if it's a general mix or specific topic
  const isGeneral = topic === "Simulacro General";
  const promptTopic = isGeneral 
    ? "temas variados y aleatorios de todo el examen EGEL Plus MERCA (Inteligencia de Mercados, Estrategia, Dirección, etc.)" 
    : `el tema específico: "${topic}"`;

  let prompt = `
    Genera ${count} preguntas de opción múltiple tipo EGEL Plus MERCA sobre ${promptTopic}.
    Dificultad: ${difficulty}.
    
    Requisitos indispensables:
    - Formato JSON estricto.
    - Cada pregunta debe ser un caso práctico o situacional (NO preguntas de definición simple).
    - 3 opciones de respuesta (A, B, C).
    - Los distractores deben ser plausibles (errores comunes).
  `;

  if (contextFile) {
    prompt += `
    \n\nCONTEXTO ADICIONAL: Se ha adjuntado un documento de referencia (Guía oficial, notas, etc.).
    INSTRUCCIÓN CRÍTICA:
    Utiliza el contenido de este documento adjunto como fuente principal para generar los casos prácticos y las preguntas.
    Si el documento contiene ejemplos, definiciones o estructuras específicas del examen, ÚSALAS para que las preguntas sean lo más reales posible.
    `;
  }

  const questionSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        stem: { type: Type.STRING, description: "El texto de la pregunta o caso práctico." },
        options: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Array de 3 opciones de respuesta." 
        },
        correctIndex: { type: Type.INTEGER, description: "Índice (0, 1, 2) de la respuesta correcta." },
        explanation: { type: Type.STRING, description: "Explicación detallada de por qué es la correcta." },
        distractorExplanations: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Explicaciones breves de por qué las otras opciones son incorrectas." 
        },
        difficulty: { type: Type.STRING, enum: ['básico', 'intermedio', 'tipo CENEVAL'] }
      },
      required: ["id", "stem", "options", "correctIndex", "explanation", "distractorExplanations", "difficulty"]
    }
  };

  const parts: any[] = [{ text: prompt }];
  if (contextFile) {
    parts.push({
      inlineData: {
        mimeType: contextFile.mimeType,
        data: contextFile.data
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: questionSchema,
      }
    });

    let text = response.text;
    if (!text) throw new Error("No response text");
    
    // Clean potential markdown code blocks provided by the model
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const questions = JSON.parse(text) as Question[];
    return questions;

  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Error al generar el cuestionario. Por favor intenta de nuevo.");
  }
};