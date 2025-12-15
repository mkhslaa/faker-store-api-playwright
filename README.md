# Faker Store API Playwright Framework

This framework contains test automation for validating the Acceptance Criteria of three user stories. There are three test scripts: user.story1.spec.ts, user.story2.spec.ts and user.story3.spec.ts

## Assumptions:
The FakeStore API performs a fake write, meaning that write operations are not persisted in MongoDB. As a result, certain tests are expected to fail.

Once the software is updated to support persistent writes, these tests should be rerun. This approach aligns with a shift-left testing strategy, where testing is considered early in the development lifecycle, even before the application is fully ready.

## Known Failing Tests:
The following scenarios are expected to fail due to the fake-write behavior. Therefore, Playwright’s expect.soft is used to prevent the test suite from stopping prematurely:

### a) Creating products with unique IDs and names
### b) Rejecting duplicate product IDs and names
### c) Displaying newly created products in the product listing
### d) Returning HTTP 204 for successful product deletion
### e) Ensuring deleted products do not appear in the product listing


## Playwright Framework Setup

- `Install`: Install recent Playwright version

## Test File

There are spec files in the e2e folder:

- `user.story1.spec.ts` : This spec file covers the test scenario for viewing all available products and adding the cheapest in-stock electronics item to the cart, verifying that the price and quantity are correct.

- `user.story2.spec.ts` : This spec file covers the test scenario for adding three clothing items and verifying that they appear in the listing. It also ensures that duplicate items are rejected.

- `user.story3.spec.ts` : This spec file covers the test scenario for deleting the lowest-rated products and verifying that they no longer appear in the listing.

## How to run
- Window Terminal GitBash

```
npm install
npx playwright test tests/user.story1.spec.ts


npm run typecheck:e2e (Type check for e2e)
npm run test:e2e (run all tests in headless mode, no video, no screenshots, no browser launch)
npm run test:e2e:report (See reports)
npm run clean:results (Remove contents from e2e/test-results )
npx playwright test (default headless mode, no video, no screenshot)
npx playwright test tests/user.story1.spec.ts (Run single test)
```

## Html reports
- `npx playwright show-report test-results/playwright/html-report`

## Allure reports
- `npx allure generate ./allure-results --clean`
- `npx allure open ./allure-report`