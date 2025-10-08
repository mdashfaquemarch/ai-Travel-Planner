import { config } from "dotenv";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  flight_tool,
  flightFunctionDeclaration,
} from "./ai/tools/google-tool/flight-tool.js";
import {
  places_to_visit_tool,
  placesToVisitFunctionDeclaration,
} from "./ai/tools/google-tool/places-tool.js";
import { ai } from "./configs/ai-config.js";

config({
  path: "./.env",
});

const app = express();

// common configuration

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// compute reliable filesystem paths for views and public
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const viewsPath = path.join(__dirname, "views");
const publicPath = path.join(__dirname, "..", "public");

// static files and views (EJS)
app.use(express.static(publicPath));
app.set("view engine", "ejs");
app.set("views", viewsPath);

// Home page for user inputs
app.get("/", (req, res) => {
  res.render("home");
});

const toolFunctions = { flight_tool, places_to_visit_tool };

const tools = [
  {
    functionDeclarations: [
      flightFunctionDeclaration,
      placesToVisitFunctionDeclaration,
    ],
  },
];

// conversation history

let contents = [
  {
    role: "model",
    parts: [
      {
        text: `You are a travel planner AI. 
You must respond ONLY with valid JSON. 
Do not include markdown, explanations, or text outside JSON. 
The JSON must follow this structure:

{
  "flights": [
    {
      "airline_logo": string,
      "price": number,
      "departure_airport": { "id": string, "name": string, "time": string },
      "arrival_airport": { "id": string, "name": string, "time": string },
      "duration": number,
      "travel_class": string,
      "flight_number": string
    }
  ],
  "places": [
    {
      "title": string,
      "rating": number,
      "reviews": number,
      "location": string,
      "thumbnail": string,
      "link": string
    }
  ]
}

`,
      },
    ],
  },
];

app.post("/ai", async (req, res) => {
  try {
    const {
      origin,
      destination,
      start_date,
      end_date,
      travelers,
      interests,
      budget_level,
    } = req.body;

    let finalResult = null;

    // Prompt for the model
    contents.push({
      role: "user",
      parts: [
        {
          text: `Generate travel options based on this input:

- Origin: ${origin || "N/A"}
- Destination: ${destination}
- Departure Date: ${start_date}
- Return/End Date: ${end_date || "N/A"}
- Travelers: ${travelers}
- Class: ${"economy"}
- Interests: ${interests?.join(", ") || "general sightseeing"}
- Budget Level: ${budget_level || "medium"}
`,
        },
      ],
    });

    // Loop until the model has no more function calls to make
    while (true) {
      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: { tools },
      });

      if (result.functionCalls && result.functionCalls.length > 0) {
        const functionCall = result.functionCalls[0];

        const { name, args } = functionCall;

        if (!toolFunctions[name]) {
          throw new Error(`Unknown function call: ${name}`);
        }

        // Call the function and get the response.
        const toolResponse = await toolFunctions[name](args);
        console.log("tool response", toolResponse);
        const functionResponsePart = {
          name: functionCall.name,
          response: {
            result: toolResponse,
          },
        };

        // Send the function response back to the model.
        contents.push({
          role: "model",
          parts: [
            {
              functionCall: functionCall,
            },
          ],
        });
        contents.push({
          role: "user",
          parts: [
            {
              functionResponse: functionResponsePart,
            },
          ],
        });
      } else {
        // No more function calls, break the loop.
        // console.log(result.text);
        finalResult = result.text;
        // Step 1: extract the message string
        let inner = finalResult;

        // Step 2: remove ```json and ``` wrappers
        inner = inner.replace(/```json\n?/, "").replace(/```$/, "");

        // Step 3: parse the inner JSON

        try {
          finalResult = JSON.parse(inner);
        } catch (err) {
          console.error("❌ Failed to parse JSON:", err);
        }
        break;
      }
    }

    // Validate the final result
    if (
      !finalResult ||
      (!finalResult.flights?.length && !finalResult.places?.length)
    ) {
      return res.status(400).json({
        success: false,
        error: "No travel options found for your criteria",
      });
    }

    return res.status(200).json(finalResult);
  } catch (error) {
    console.error("Server Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "An unexpected error occurred",
    });
  }
});


const PORT = process.env.PORT || 500;

app.listen(PORT, () => {
  console.log(`server is runnig http://localhost:${PORT}`);
});
