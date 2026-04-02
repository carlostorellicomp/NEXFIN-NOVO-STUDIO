
import { GoogleGenAI, Type } from "@google/genai";
import { TransactionType, Recurrence } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ParsedTransaction {
  description: string;
  amount: number;
  type: TransactionType;
  categoryName: string;
  tags: string[];
  isFixed: boolean;
  recurrence: Recurrence;
}

const transactionSchema = {
  type: Type.OBJECT,
  properties: {
    description: { type: Type.STRING, description: "Breve descrição da transação" },
    amount: { type: Type.NUMBER, description: "Valor numérico da transação" },
    type: { type: Type.STRING, enum: [TransactionType.INCOME, TransactionType.EXPENSE], description: "Se é uma entrada ou saída" },
    categoryName: { type: Type.STRING, description: "Nome da categoria sugerida (ex: Alimentação, Transporte, Salário, Moradia, Compras, Saúde, Lazer)" },
    tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Tags relevantes para a compra" },
    isFixed: { type: Type.BOOLEAN, description: "Se é um custo fixo recorrente" },
    recurrence: { type: Type.STRING, enum: [Recurrence.NONE, Recurrence.DAILY, Recurrence.WEEKLY, Recurrence.MONTHLY, Recurrence.YEARLY], description: "Frequência da transação" }
  },
  required: ["description", "amount", "type", "categoryName"]
};

export const parseFinanceInput = async (input: string | { data: string, mimeType: string }): Promise<ParsedTransaction | null> => {
  try {
    const isImage = typeof input !== 'string';
    const content = isImage 
      ? { parts: [{ inlineData: input }, { text: "Analise este comprovante ou imagem financeira e extraia os detalhes da transação." }] }
      : `Analise esta entrada financeira: "${input}". Extraia os detalhes.`;

    const todayStr = new Date().toLocaleDateString('pt-BR');

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: isImage ? content : [{ parts: [{ text: content as string }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: transactionSchema,
        systemInstruction: `Você é um assistente financeiro inteligente brasileiro. A data de hoje é ${todayStr}. Extraia detalhes de transações de texto ou imagem. Mapeie a categoria para: Alimentação, Transporte, Moradia, Lazer, Compras, Saúde, Salário ou Outros. Se o valor não for especificado, tente adivinhar pelo contexto ou retorne 0. Use números POSITIVOS para valores mesmo em despesas.`
      }
    });

    const jsonStr = response.text?.trim() || "{}";
    return JSON.parse(jsonStr) as ParsedTransaction;
  } catch (error) {
    console.error("Erro de processamento Gemini:", error);
    return null;
  }
};
