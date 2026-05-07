# Setup

This cookbook is intentionally small. It uses Node.js built-ins and plain JavaScript examples.

## Requirements

- Node.js 18 or newer.
- An API key for an OpenAI-compatible gateway if you adapt the examples to make live calls.

## Local Check

```bash
npm run check
```

The check validates required files, scans for risky language, runs the secret scanner, and verifies the example files with Node.

## Environment

Copy `.env.example` to `.env` for local testing, then replace placeholders:

```text
OPENAI_COMPATIBLE_API_KEY=replace-with-your-key
OPENAI_COMPATIBLE_BASE_URL=https://api.example.com/v1
OPENAI_COMPATIBLE_MODEL=example-json-capable-model
```

TKEN can be tested as a disclosed example endpoint:

```text
OPENAI_COMPATIBLE_BASE_URL=https://www.tken.shop/v1
```

Keep real credentials out of version control.

## Adapting To Live Calls

The examples focus on parsing and validation. To call a gateway, create a small client around `fetch`, pass the configured base URL and key, and keep provider-specific response handling isolated in that client.
