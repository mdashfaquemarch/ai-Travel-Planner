const response_format_json = {
  type: "json_schema",
  json_schema: {
    name: "product_review",
    schema: {
      type: "object",
      properties: {
        product_name: { type: "string" },
        rating: { type: "number" },
        sentiment: {
          type: "string",
          enum: ["positive", "negative", "neutral"],
        },
        key_features: {
          type: "array",
          items: { type: "string" },
        },
      },
      required: ["product_name", "rating", "sentiment", "key_features"],
      additionalProperties: false,
    },
  },
};

export {response_format_json}