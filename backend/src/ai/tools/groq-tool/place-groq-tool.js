import { getJson } from "serpapi";


const placeFunctionDeclaration = {
  type: "function",
  function: {
    name: "place_tool",
    description:
      "Fetches available flights for a travel itinerary based on origin, destination, dates, and number of travelers.",
    parameters: {
      type: "object",
      properties: {
        destination: {
          type: Type.STRING,
          description:
            'The city or location where the traveler is going (e.g., "Paris", "Tokyo").',
        },
      },
      required: ["destination"],
    },
  },
};

async function place_tool(params) {
  const result = await getJson({
    engine: "tripadvisor",
    q: params.destination,
    ssrc: "A",
    api_key: process.env.SERP_API_KEY,
    limit: 10,
  });

  return result["locations"];
}

export { place_tool, placeFunctionDeclaration };
