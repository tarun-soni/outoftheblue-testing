## setup, config, and execution

- `npm install`
- `npx playwright install`
- `npm run test`

- `npm run test:ui` to run tests in UI mode

- `npm run report` to generate a report

## config

- `config/testConfig.json`
- testConfig.json has baseURL and productPages to test (a sample shopify website is provided)

## Approach and Trade-offs

### Approach

The solution is built using **Playwright with TypeScript** for reliable browser automation and
cross-browser support. The project is structured for clarity and maintainability:

- **Framework**: Playwright.
- **Config**: Centralized test configuration (`testConfig.json`) for URLs, timeouts, and retries.
- **Global Setup**: Handles environment initialization and shared test state.
- **Tests**: Split into focused specs (`productPage.spec.ts`, `imageValidation.spec.ts`,
  `errorDetection.spec.ts`) to cover the three core requirements.
- **Utils**: Common selectors and helpers for reusability.
- **Reports**: JSON and HTML reports for error tracking and CI/CD visibility.
- **Playwright Config**: Defines browser, viewport, and reporter settings.

This modular design ensures tests are easy to extend for additional ecommerce flows
(e.g., checkout, cart validation).

### Trade-offs

- **Scope vs. Depth**: Focused on breadth of coverage (product pages, images, errors), as I planned to support any shopify/ecommerce website, but not a specific one hence a tradeoff in depth for deeper specific tests.
