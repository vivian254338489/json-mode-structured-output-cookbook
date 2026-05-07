const samples = [
  '{"title":"Meeting summary","actions":["send notes","book follow-up"]}',
  '{"title":"Broken example","actions":["missing end quote]}'
];

function parseJsonResponse(content) {
  try {
    return { ok: true, value: JSON.parse(content) };
  } catch (error) {
    return {
      ok: false,
      error: `Response was not valid JSON: ${error.message}`
    };
  }
}

for (const sample of samples) {
  const result = parseJsonResponse(sample);
  if (result.ok) {
    console.log("parsed", result.value);
  } else {
    console.log("rejected", result.error);
  }
}

export { parseJsonResponse };
