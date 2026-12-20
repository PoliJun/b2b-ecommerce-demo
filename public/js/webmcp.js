(function registerNorthyardTools() {
  const manager =
    window.toolManager ||
    (document.modelContext && document.modelContext.registerTool
      ? document.modelContext
      : null) ||
    (navigator.modelContext && navigator.modelContext.registerTool
      ? navigator.modelContext
      : null);

  if (!manager || typeof manager.registerTool !== "function") return;

  async function getJson(url) {
    const response = await fetch(url);
    return response.json();
  }

  function register(tool) {
    const modern = {
      name: tool.name,
      execute: tool.execute,
      naturalLanguageProperties: {
        description: tool.description,
        inputSchema: tool.inputSchema,
        outputSchema: { type: "object" },
        annotations: tool.annotations || {},
      },
    };
    try {
      return manager.registerTool(modern);
    } catch {
      return manager.registerTool({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
        execute: tool.execute,
        annotations: tool.annotations || {},
      });
    }
  }

  register({
    name: "search_machines",
    description: "Find catalog models by family, weight class, job, or free text. Read-only.",
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      properties: {
        family: { type: "string" },
        weightClass: { type: "string" },
        job: { type: "string" },
        q: { type: "string" },
      },
    },
    execute: async (input = {}) => {
      const params = new URLSearchParams();
      for (const key of ["family", "weightClass", "job", "q"]) {
        if (input[key]) params.set(key, input[key]);
      }
      return getJson(`/api/catalog?${params.toString()}`);
    },
  });

  register({
    name: "get_machine_spec",
    description: "Return the specification and options for one model. Read-only. Does not return a price.",
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      properties: { model: { type: "string" } },
      required: ["model"],
    },
    execute: async (input = {}) => getJson(`/api/catalog?model=${encodeURIComponent(input.model || "")}`),
  });

  register({
    name: "get_quote_requirements",
    description: "Return the fields a quote request needs. Read-only.",
    annotations: { readOnlyHint: true },
    inputSchema: { type: "object", properties: {} },
    execute: async () => getJson("/api/catalog?requirements=1"),
  });

  register({
    name: "submit_quote_request",
    description:
      "Send a structured quote request. Consequential: confirm company, destination, and contact with the user before calling.",
    annotations: { consequentialHint: true, readOnlyHint: false },
    inputSchema: {
      type: "object",
      properties: {
        company: { type: "string" },
        country: { type: "string" },
        machine: { type: "string" },
        quantity: { type: "string" },
        destination: { type: "string" },
        work: { type: "string" },
        contact: { type: "string" },
        incoterm: { type: "string" },
        deliveryWindow: { type: "string" },
        options: { type: "string" },
        inspection: { type: "string" },
        notes: { type: "string" },
        confirmed: { type: "boolean" },
      },
      required: ["company", "country", "machine", "quantity", "destination", "work", "contact"],
    },
    execute: async (input = {}) => {
      if (!input.confirmed) {
        return {
          needsConfirmation: true,
          message:
            "Confirm with the user before sending company details. Call again with confirmed=true after they agree.",
          draft: input,
        };
      }
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      return response.json();
    },
  });
})();
