

const budgetFunctionDeclaration = {
    "type": "function",
      "function": {
        "name": "budget_tool",
        "description": "Get the current weather in a given location",
        "parameters": {
          "type": "object",
          "properties": {
            "total_budget": {
              "type": "number",
              "description": "The city and state, e.g. San Francisco, CA"
            },
          },
          "required": ["total_budget"]
        }
      }
}



async function budget_tool(params) {
    try {
        
    } catch (error) {
        console.log("Error in Budget tool", error.message);
        throw error;
    }
}

