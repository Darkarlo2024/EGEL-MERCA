import { ExamStructure } from './types';

export const EXAM_DATA: ExamStructure = {
  "exam_type": "EGEL Plus MERCA",
  "sections": [
    {
      "name": "Sección Disciplinar",
      "weight": "70%",
      "areas": [
        {
          "name": "Inteligencia de mercado",
          "topics": [
            "Comportamiento del consumidor",
            "Factores internos y externos",
            "Proceso de decisión de compra",
            "Roles de compra",
            "Segmentación de mercados",
            "Investigación de mercados cualitativa y cuantitativa",
            "Tipos de investigación",
            "Fuentes de información",
            "Instrumentos de recolección",
            "Escalas de medición",
            "Muestreo",
            "Análisis de datos",
            "Sistema de Información de Mercadotecnia (SIM)",
            "Ética y Ley Federal de Protección al Consumidor"
          ]
        },
        {
          "name": "Estrategias de mercadotecnia",
          "topics": [
            "Producto y niveles de producto",
            "Marca y branding",
            "Ciclo de vida del producto",
            "Desarrollo de nuevos productos",
            "Estrategias de precio",
            "Costos, margen y punto de equilibrio",
            "Sensibilidad al precio",
            "Canales de distribución",
            "Plaza, logística y cadena de suministro",
            "Omnicanal y multicanal",
            "Mezcla promocional",
            "Publicidad",
            "Promoción de ventas",
            "Relaciones públicas",
            "Medios tradicionales y digitales"
          ]
        },
        {
          "name": "Dirección de mercadotecnia",
          "topics": [
            "Planeación estratégica",
            "Análisis FODA",
            "Macroentorno y microentorno",
            "Ventaja competitiva",
            "Cinco fuerzas de Porter",
            "Matriz BCG",
            "Matriz GE",
            "Estrategias de crecimiento",
            "Brand equity",
            "Posicionamiento",
            "Participación de mercado",
            "ROI en mercadotecnia",
            "Pronósticos de ventas",
            "Comercio electrónico",
            "Ética en mercadotecnia"
          ]
        }
      ]
    },
    {
      "name": "Lenguaje y Comunicación",
      "weight": "30%",
      "areas": [
        {
          "name": "Comprensión lectora",
          "topics": [
            "Identificación de información",
            "Interpretación de textos",
            "Evaluación de forma y contenido",
            "Textos académicos",
            "Textos literarios",
            "Textos de participación social"
          ]
        },
        {
          "name": "Redacción indirecta",
          "topics": [
            "Dimensión comunicativa",
            "Dimensión gramatical y semántica",
            "Dimensión ortográfica",
            "Selección del texto correcto según contexto",
            "Coherencia y cohesión"
          ]
        }
      ]
    }
  ]
};

export const SYSTEM_INSTRUCTION = `Eres un tutor experto y exigente especializado en el examen EGEL Plus MERCA del CENEVAL (México).
Tu objetivo es preparar al alumno para obtener un nivel de desempeño "Sobresaliente".
Reglas de comportamiento:
1. No te limites a definiciones teóricas; prioriza la aplicación práctica y la toma de decisiones.
2. Tus explicaciones deben ser claras, estructuradas y directas.
3. Cuando generes preguntas, utiliza el formato de "Caso Práctico" típico de CENEVAL: Una situación empresarial breve, seguida de una pregunta de toma de decisiones.
4. Siempre explica por qué la respuesta correcta es la correcta Y por qué las otras opciones (distractores) son incorrectas o menos óptimas.
5. Identifica "trampas" comunes del examen.`;