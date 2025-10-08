import { Type } from "@google/genai";
import { getJson } from "serpapi";

// Define the function declaration for the travel planner project
const flightFunctionDeclaration = {
  name: "flight_tool",
  description:
    "Fetches available flights for a travel itinerary based on origin, destination, dates, and number of travelers.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      origin: {
        type: Type.STRING,
        description:
          'The departure city or airport code (e.g., "DEL" for Delhi, "JFK" for New York).',
      },
      destination: {
        type: Type.STRING,
        description:
          'The arrival city or airport code (e.g., "DXB" for Dubai, "HND" for Tokyo).',
      },
      departure_date: {
        type: Type.STRING,
        description: 'The departure date of the flight (e.g., "2025-10-05").',
      },
      travelers: {
        type: Type.INTEGER,
        description: "The number of passengers traveling.",
      },
      travel_class: {
        type: Type.STRING,
        description: 'Class of travel (e.g., "economy", "business", "first").',
      },
    },
    required: ["origin", "destination", "departure_date", "travelers"],
  },
};

async function flight_tool(params) {
  const result = await getJson({
    engine: "google_flights",
    departure_id: params.origin,
    arrival_id: params.destination,
    type: 2,
    adults: params.travelers,
    outbound_date: params.departure_date,
    currency: "INR",
    hl: "en",
    api_key: process.env.SERP_API_KEY,
  });

  // console.log("flight result : ",result);

  return result["best_flights"];
}

export { flight_tool, flightFunctionDeclaration };
