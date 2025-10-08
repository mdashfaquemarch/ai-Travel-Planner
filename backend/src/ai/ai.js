import Groq from "groq-sdk";
import { response_format_json } from "./output/output-structure.js";
import { flight_tool, flightFunctionDeclaration } from "./tools/groq-tool/flight-groq-tool.js";
import { place_tool, placeFunctionDeclaration } from "./tools/groq-tool/place-groq-tool.js";
import { config } from "dotenv";

config();

const groq = new Groq();

const availableTools = {
  flight_tool,
  place_tool,
};

const history = [
  {
    role: "system",
    content: "Explain why fast inference is critical for reasoning models",
  },
];

async function generateTravelPlan(userInput) {
  try {
    history.push({
      role: "user",
      content: userInput,
    });

    while (true) {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: history,
        tools: [flightFunctionDeclaration, placeFunctionDeclaration],
        temperature: 0,
        // response_format: response_format_json,
        tool_choice: "auto",
      });

      history.push(completion.choices[0].message);

      const toolCalls = completion.choices[0]?.message?.tool_calls;

      if (!toolCalls) {
        return completion.choices[0]?.message?.content;
      }

      for (const tool of toolCalls) {
        const { name, arguments: args } = tool.function;

        if (!availableTools[name]) {
          throw new Error("Unknown funcation call");
        }

        const toolResponse = await availableTools[name](args);

        history.push({
          tool_call_id: tool.id,
          role: "tool",
          name: name,
          content: toolResponse,
        });
      }
    }
  
  } catch (error) {
    console.log(`Error while generating Plan:`, error.message);
    throw error;
  }
}



export { generateTravelPlan };
