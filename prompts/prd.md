# PRD: Custom Headless E-commerce Storefront

## 1. Project Overview
Recreate the design and shopping experience of https://www.fluxtheory.in/ using a custom frontend and Shopify commerce backend.

**Goal:** Build a responsive, high-performance D2C storefront with custom UI, animations, and seamless shopping functionality.

## 2. Technology Stack
- **Frontend:** Next.js App Router, React, TypeScript
- **Styling:** CSS, Tailwind CSS
- **Animations:** GSAP, Lenis (optional)
- **Commerce:** Shopify Storefront API
- **Checkout:** Shopify-hosted checkout
- **Deployment:** Vercel
- **Version control:** Git

## 3. Project Phases

### Phase 1 — Environment Audit & Planning
- Inspect existing files, Node.js, npm, Git, and dependencies.
- Identify missing requirements and potential conflicts.
- Analyze the reference website's layout, responsiveness, and interactions.
- Produce an architecture plan and implementation checklist.

**Deliverable:** Environment audit and approved technical architecture.

### Phase 2 — Project Setup
- Initialize or adapt the Next.js project.
- Configure TypeScript, ESLint, Tailwind CSS, and Git.
- Create a scalable folder structure.
- Configure environment variables and error handling.

**Deliverable:** Clean project that runs locally and passes initial checks.

### Phase 3 — Design System
- Define colors, typography, spacing, breakpoints, and design tokens.
- Establish reusable buttons, containers, and layout components.
- Establish responsive rules and animation conventions.

**Deliverable:** Consistent, reusable design system.

### Phase 4 — UI Development
- Build announcement bar, navigation, homepage hero, product sections, brand storytelling, and footer.
- Implement collection and product detail pages.
- Create responsive mobile navigation and shopping cart UI.
- Reproduce verified reference interactions using original or authorized assets.

**Deliverable:** Responsive custom storefront with functional navigation.

### Phase 5 — Shopify Integration
- Configure the Storefront API securely.
- Fetch live products, collections, variants, prices, and inventory data where supported.
- Implement cart creation, item updates, quantity changes, and removal.
- Connect the cart to Shopify-hosted checkout.
- Handle loading, empty, error, and unavailable-product states.

**Deliverable:** Working headless commerce integration with Shopify.

### Phase 6 — Animations & UX Polish
- Add purposeful GSAP animations and smooth scrolling if appropriate.
- Optimize image loading and transitions.
- Respect reduced-motion preferences and accessibility requirements.
- Ensure interactions work on touch devices and keyboards.

**Deliverable:** Polished, accessible user experience.

### Phase 7 — Quality Assurance
- Run TypeScript checks, ESLint, tests, and production builds.
- Test desktop, tablet, and mobile layouts.
- Verify navigation, product loading, cart behavior, and checkout handoff.
- Check SEO metadata, accessibility, performance, and security.
- Fix identified issues and document anything unverified.

**Deliverable:** Tested release candidate with a verification report.

### Phase 8 — Deployment & Handover
- Configure production environment variables.
- Deploy to Vercel.
- Verify the deployed application and Shopify connectivity.
- Document setup, architecture, commands, deployment, and troubleshooting.

**Deliverable:** Deployed storefront and complete technical documentation.

## 4. Non-Functional Requirements
- Responsive across mobile, tablet, and desktop.
- Strong Core Web Vitals and optimized assets.
- Semantic HTML and accessible interactions.
- Secure handling of API credentials.
- SEO-friendly routing and metadata.
- Strict TypeScript and maintainable reusable components.
- No fake production data or unverified completion claims.

## 5. Definition of Done
The project is complete when the storefront is deployed, Shopify products and cart work correctly, checkout handoff is verified, responsive layouts are tested, production checks pass, and documentation is complete.

## 6. Execution Instructions
Act as the principal engineer and execute each phase sequentially. For every phase:

1. Inspect and plan.
2. Implement the required work.
3. Run relevant checks.
4. Fix errors.
5. Record deliverables, verification results, and blockers.
6. Proceed to the next phase.

Do not stop at planning or generate the entire application in one file. Ask for clarification only when a critical decision or missing credential blocks progress. Never claim a feature works until it has been tested.