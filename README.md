# IT23752504 - Playwright Test Project

## Prerequisites

- [Node.js](https://nodejs.org/) (version 16 or higher)
- npm (comes with Node.js)

## Installation

1. **Clone or download the project**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Playwright browsers:**
   ```bash
   npx playwright install
   ```

## Dependencies

| Package | Version | Description |
|---------|---------|-------------|
| @playwright/test | ^1.58.0 | Playwright testing framework |
| xlsx | ^0.18.5 | Excel file parsing |
| exceljs | ^4.4.0 | Excel file manipulation |
| xlsx-style | ^0.8.13 | Excel styling support |

## Running Tests

```bash
# Run all tests
npm test

# Run tests with UI mode
npm run test:watch

# Run tests in debug mode
npm run test:debug

# Run tests with single worker
npx playwright test --workers=1
```

## Project Structure

```
├── tests/
│   └── test.spec.js       # Test specifications
├── test-results/          # Test output results
├── playwright-report/     # HTML test reports
├── custom-reporter.js     # Custom reporter configuration
├── playwright.config.js   # Playwright configuration
└── package.json           # Project dependencies
```

## View Test Report

After running tests, open the HTML report:
```bash
npx playwright show-report
```
