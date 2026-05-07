const requiredSchema = {
  title: "string",
  summary: "string",
  priority: ["low", "medium", "high"]
};

function validateTicket(value) {
  const issues = [];

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return ["response must be a JSON object"];
  }

  if (typeof value.title !== requiredSchema.title) {
    issues.push("title must be a string");
  }

  if (typeof value.summary !== requiredSchema.summary) {
    issues.push("summary must be a string");
  }

  if (!requiredSchema.priority.includes(value.priority)) {
    issues.push("priority must be one of: low, medium, high");
  }

  return issues;
}

function buildRepairPrompt(originalJson, issues) {
  return [
    "Return only valid JSON.",
    "Repair the object so it matches the required shape.",
    `Validation issues: ${issues.join("; ")}`,
    `Original JSON: ${JSON.stringify(originalJson)}`
  ].join("\n");
}

const modelResponse = {
  title: "Webhook parser fails",
  summary: 404,
  priority: "urgent"
};

const issues = validateTicket(modelResponse);

if (issues.length === 0) {
  console.log("valid", modelResponse);
} else {
  console.log(buildRepairPrompt(modelResponse, issues));
}

export { validateTicket, buildRepairPrompt };
