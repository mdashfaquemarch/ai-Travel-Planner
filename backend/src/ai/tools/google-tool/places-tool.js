/*✅ Key Features

- Destination → city/region for attractions.

- Dates → to know duration (how many days).

- Interests → customize recommendations (e.g., foodie → street food tours).

- Budget level → suggests free/paid/luxury experiences.

- Travelers → helps suggest family-friendly vs solo activities.
 */

// Example :

/*

{
  "destination": "Paris",
  "start_date": "2025-12-01",
  "end_date": "2025-12-05",
  "travelers": 2,
  "interests": ["history", "food", "shopping"],
  "budget_level": "medium"
}

*/

import { Type } from "@google/genai";
import { getJson } from "serpapi";

// Define the function declaration for suggesting places to visit
const placesToVisitFunctionDeclaration = {
  name: "places_to_visit_tool",
  description:
    "Fetches recommended places to visit and activities at a travel destination based on preferences and trip duration.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      destination: {
        type: Type.STRING,
        description:
          'The city or location where the traveler is going (e.g., "Paris", "Tokyo").',
      },
      start_date: {
        type: Type.STRING,
        description: 'Start date of the trip (e.g., "2025-10-05").',
      },
      end_date: {
        type: Type.STRING,
        description: 'End date of the trip (e.g., "2025-10-10").',
      },
      travelers: {
        type: Type.INTEGER,
        description: "The number of people traveling.",
      },
      budget_level: {
        type: Type.STRING,
        description:
          'Budget preference for activities (e.g., "low", "medium", "luxury").',
      },
    },
    required: ["destination", "start_date", "end_date"],
  },
};

async function places_to_visit_tool(params) {
  const result = await getJson({
    engine: "tripadvisor",
    q: params.destination,
    ssrc: "A",
    api_key: process.env.SERP_API_KEY,
    limit: 10,
  });

  

  return result["locations"];
}

// places_to_visit_tool({destination: "India"})

export { placesToVisitFunctionDeclaration, places_to_visit_tool };
