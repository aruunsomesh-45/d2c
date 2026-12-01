# Responsive audit

**Status: NOT RUN.** No browser was available, so no viewport was rendered or inspected.

Planned viewports: 320×568, 375×812, 430×932, 768×1024, 1366×768, 1440×900, 1920×1080.

Candidates from code review (not verified on a device):
- Hero headline sizes use `clamp()` with `svh` units; tablet and mobile overrides are in `hero.css`.
- The reel and the product gallery use fixed aspect ratios that should be checked for cropping on small phones.
- The enquiry overlay uses a two-column grid from the `md` breakpoint; check it at 320px.

Next step: render each viewport in a browser and record overflow, wrapping and tap-target results here.
