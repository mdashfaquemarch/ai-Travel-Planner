import { getJson } from "serpapi";


const flightFunctionDeclaration = {
  type: "function",
  function: {
    name: "flight_tool",
    description:
      "Fetches available flights for a travel itinerary based on origin, destination, dates, and number of travelers.",
    parameters: {
      type: "object",
      properties: {
        departure_id: {
          type: "string",
          description:
            "Departure airport code(s) or location kgmid(s). Airport codes are 3-letter uppercase (e.g., 'CDG' for Paris Charles de Gaulle, 'AUS' for Austin-Bergstrom). Location kgmids start with '/m/' (e.g., '/m/0vzm' for Austin, TX). Multiple values allowed, separated by commas (e.g., 'CDG,ORY,/m/04jpl').",
        },
        arrival_id: {
          type: "string",
          description:
            "Arrival airport code(s) or location kgmid(s). Airport codes are 3-letter uppercase (e.g., 'CDG' for Paris Charles de Gaulle, 'AUS' for Austin-Bergstrom). Location kgmids start with '/m/' (e.g., '/m/0vzm' for Austin, TX). Multiple values allowed, separated by commas (e.g., 'CDG,ORY,/m/04jpl').",
        },
        departure_date: {
          type: "string",
          description:
            "The departure date of the flight in ISO format (e.g., '2025-10-05').",
        },
        travelers: {
          type: "number",
          description: "The number of passengers traveling.",
        },
      },
      required: ["departure_id", "arrival_id", "departure_date", "travelers"],
    },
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

export {flightFunctionDeclaration, flight_tool}
