import { GoogleGenAI, Type } from '@google/genai';
import { config } from 'dotenv';

config({
    path: "./.env"
});

// Configure the client
const ai = new GoogleGenAI({apiKey: process.env.GOOGLE_API_KEY});


export {ai};