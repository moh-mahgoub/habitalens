export default {
  testMatch: "*.spec.js",
  webServer: {
    command: "npx vite --base=/habitalens/",
    url: "http://localhost:5173/habitalens/",
  },
  use: {
    baseURL: "http://localhost:5173/habitalens/",
    viewport: { width: 375, height: 812 },
  },
  projects: ["chromium", "webkit"].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
};
