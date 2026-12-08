# JengaForge — API Reference

Base URL: same-origin (`/api/*`) served by Express in `server.ts` on port `3000`.  
All `POST` endpoints expect `Content-Type: application/json` (payload limit: `12mb` for multimodal image uploads).

---

## Health Check

### `GET /api/health`

Returns server readiness metadata.

**Response (`200 OK`)**
```json
{
  "status": "ok",
  "suite": "JengaForge",
  "aiConfigured": false
}
```

---

## AI Endpoints

Hosted AI is off by default. When configured, POST requests require a verified Firebase ID token in the Authorization bearer header. Gemini calls use the server-configured model.

### Error Envelope

```json
{
  "error": "Human-readable diagnostic message"
}
```

| Status | Cause |
|---|---|
| `400` | Invalid JSON or invalid request fields |
| `401` | Missing or unverified sign-in token |
| `403` | The signed-in account does not have a verified email |
| `405` | Unsupported method |
| `413` | Request body too large |
| `429` | Preview or upstream quota reached |
| `502` | The AI provider did not complete the request |
| `503` | Hosted AI disabled or not configured |

---

### 1. `POST /api/ai/prompt-studio`

Used by **JengaPrompts** (`src/components/sections/JengaPrompts.tsx`).

**Request Body**
```json
{
  "mode": "run | compare | optimize",
  "systemPrompt": "string (optional)",
  "userPrompt": "string (required)",
  "variantBPrompt": "string (optional, used in compare mode)",
  "constraints": "string (optional)"
}
```

**Responses (`200 OK`)**
- `mode: "run"` → `{ "output": "string" }`
- `mode: "compare"` → `{ "outputA": "string", "outputB": "string" }`
- `mode: "optimize"` →
  ```json
  {
    "result": {
      "optimizedSystem": "string",
      "optimizedPrompt": "string",
      "optimizedConstraints": "string",
      "diagnostics": ["string"]
    }
  }
  ```

---

### 2. `POST /api/ai/viz-remix`

Used by **VizPrompts Studio** (`src/components/sections/VizPromptsStudio.tsx`).

**Request Body**
```json
{
  "imageBase64": "string (optional if assetPath provided)",
  "mimeType": "string (default image/jpeg)",
  "assetPath": "string (optional preset path under /src/assets/images/)",
  "targetStyle": "string",
  "remixDirective": "string",
  "aspectRatio": "4:3 | 16:9 | 1:1"
}
```

**Response (`200 OK`)**
```json
{
  "remix": {
    "sourceAnalysis": "string",
    "remixPrompt": "string",
    "negativePrompt": "string",
    "paletteHexes": ["#0A0A0A", "#FFD100", "#FAF9F5"],
    "lightingSpec": "string",
    "compositionNotes": ["string"],
    "blueprintSvg": "<svg ...>...</svg>"
  }
}
```

---

### 3. `POST /api/ai/context-compile`

Used by **JengaContext** (`src/components/sections/JengaContext.tsx`).

**Request Body**
```json
{
  "blocks": [
    {
      "title": "string",
      "kind": "System Rules | Domain Docs | Few-Shot | Constraints",
      "weight": "Critical | High | Supporting",
      "content": "string"
    }
  ],
  "testQuery": "string"
}
```

**Response (`200 OK`)**
```json
{
  "compiled": {
    "compiledPacket": "string",
    "tokenSavingsPct": 32,
    "auditFindings": ["string"],
    "testOutput": "string"
  }
}
```

---

### 4. `POST /api/ai/jenga-ui`

Used by **JengaUI** (`src/components/sections/JengaUI.tsx`).

**Request Body**
```json
{
  "prompt": "string (required)",
  "styleMode": "string",
  "viewport": "desktop | mobile"
}
```

**Response (`200 OK`)**
```json
{
  "ui": {
    "componentName": "string",
    "previewHtml": "string",
    "reactTsx": "string",
    "uxNotes": ["string"]
  }
}
```

---

### 5. `POST /api/ai/bunifu-agent`

Used by **BunifuAgent** (`src/components/sections/BunifuAgent.tsx`).

**Request Body**
```json
{
  "agentRole": "string",
  "goal": "string (required)",
  "context": "string (optional)"
}
```

**Response (`200 OK`)**
```json
{
  "plan": {
    "planSummary": "string",
    "steps": [
      {
        "title": "string",
        "toolRecommended": "string",
        "duration": "string",
        "deliverable": "string"
      }
    ]
  }
}
```

---

### 6. `POST /api/ai/datamambo`

Used by **DataMambo** (`src/components/sections/DataMambo.tsx`).

**Request Body**
```json
{
  "channels": [
    {
      "platform": "string",
      "followers": 14800,
      "impressions": 186400,
      "engagementRate": 4.8,
      "clicks": 3920,
      "conversions": 118
    }
  ],
  "focusGoal": "string"
}
```

**Response (`200 OK`)**
```json
{
  "diagnosis": {
    "summary": "string",
    "topLever": "string",
    "findings": ["string"],
    "experiments": ["string"]
  }
}
```

---

### 7. `POST /api/ai/postiflow`

Used by **PostiFlow** (`src/components/sections/PostiFlow.tsx`).

**Request Body**
```json
{
  "coreNote": "string (required)",
  "ctaLink": "string (optional)",
  "tone": "string (optional)"
}
```

**Response (`200 OK`)**
```json
{
  "repurposed": {
    "xThread": "string",
    "linkedinPost": "string",
    "shortVideoScript": "string",
    "newsletterBlurb": "string"
  }
}
```

---

### 8. `POST /api/ai/safari-tutor`

Used by **SafariLearn** (`src/components/sections/SafariLearn.tsx`).

**Request Body**
```json
{
  "lessonTitle": "string",
  "level": "Beginner | Intermediate | Pro",
  "question": "string (required)"
}
```

**Response (`200 OK`)**
```json
{
  "answer": "string"
}
```
