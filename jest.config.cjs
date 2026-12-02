/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/src"],
  testMatch: ["**/*.test.ts", "**/*.test.tsx"],
  testPathIgnorePatterns: ["/node_modules/", "/dist/", "/e2e/"],
  setupFilesAfterEnv: ["<rootDir>/src/test/setupTests.ts"],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: "tsconfig.test.json",
      },
    ],
  },
  moduleNameMapper: {
    "^@stylexjs/stylex$": "<rootDir>/src/test/stylexMock.cjs",
    "\\.(css|less|scss|sass)$": "<rootDir>/src/test/styleMock.cjs",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/main.tsx",
    "!src/vite-env.d.ts",
    "!src/data/lesson-template.ts",
    "!src/styles/**/*.stylex.ts",
    "!src/test/**",
    "!src/**/*.test.{ts,tsx}",
  ],
  coverageDirectory: "coverage",
};
