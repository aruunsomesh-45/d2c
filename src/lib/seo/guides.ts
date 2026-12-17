import type { ShopifyArticle } from "@/lib/shopify/blogs";

// Duplicate one entry for a new guide. Shopify wins when the handle matches.
export const guides: ShopifyArticle[] = [
  {
    handle: "convex-mirror-bedroom-placement",
    title: "Where to put a convex mirror in a small bedroom",
    excerpt: "Try the wall beside your desk first. A convex mirror takes in a wide view, so the room behind you matters as much as the wall in front.",
    image: {url:"/images/collections/convex-selfie.jpg",altText:"Sticker-covered round mirror reflecting a bed, desk and photographer"},
    contentHtml: `
<p>Imagine getting the perfect light on your face and spotting a drying rack right beside your head in the photo. The rack is across the room. How did it get there?</p>
<p>A convex mirror curves outwards. It fits more of the room into a small circle, and things look smaller as a result. That makes it fun for a group selfie and less useful for checking the exact fit of a shirt.</p>
<h2>Which wall gives you the shot you want?</h2>
<ul><li><strong>At a desk</strong> try the side wall. Sit down and look for a reflection that includes your lamp and favourite print. If your monitor dominates, test the opposite side.</li>
<li><strong>For standing selfies</strong> start near eye level. Face the brightest part of the room and check whether the window itself appears as a white patch.</li>
<li><strong>In a shared hostel room</strong> choose a view towards your own shelves. Check both edges for a roommate’s bed, personal photos or a timetable before posting.</li></ul>
<h2>Will a 12-inch convex mirror fit?</h2>
<p>The JUZTMIRRORS Classic is 12 inches across, about 30.5 cm. Cut a paper circle that size. Ask a friend to hold it at two spots while you take a picture from the doorway. This tells you how much wall it fills. Only the curved mirror can show you the actual reflection.</p>
<h2>How do you check the angle?</h2>
<p>Before fixing the position, have someone hold the mirror securely while you take one photo seated and one standing. Keep your phone at the same zoom. Compare the outer edge first, then your face. If the ceiling fills half the circle, try a lower position.</p>
<h2>Can it replace a dressing mirror?</h2>
<p>Keep a flat mirror for checking proportions. Pick the curved one when the whole point is to get you, your friends and your room in one shot.</p>
<p><a href="/products/classic-convex-mirror">See the 12-inch Classic Convex Mirror</a> or <a href="/blogs/diet-coke-mirror-bedroom-ideas">try a tall mirror beside a wardrobe</a>.</p>`
  },
  {
    handle:"diet-coke-mirror-bedroom-ideas",
    title:"Three ways to style a Diet Coke mirror in a bedroom",
    excerpt:"Give the red lettering one colour to echo and leave the silhouette room to breathe. Start beside a wardrobe, above a low cabinet or at the edge of a gallery wall.",
    image:{url:"/images/collections/beverage-silhouettes.jpg",altText:"Can-shaped Diet Coke wall mirror with red lettering reflecting a neutral bedroom"},
    contentHtml:`
<p>Take a look at the bedroom in the photo. Cover the red lettering with your thumb. What’s left is all warm wood, pale bedding and a little pottery. The room is quiet enough that one familiar shape changes the whole scene.</p>
<h2>1. Use the strip beside your wardrobe</h2>
<p>Open the door fully, including the handle. Mark the usable wall width on paper and compare it with the dimensions of your chosen mirror. Check the view from the bed too. A slim gap can look spacious from one angle and disappear behind a curtain from another.</p>
<h2>2. Pick up the red above a low cabinet</h2>
<p>Try a single red paperback or a pair of headphones on the cabinet. Put everything else away for the first photo. Add one object back at a time. When you start reading the book spine before you notice the can, move it farther to the side.</p>
<h2>3. Let the shape finish a poster wall</h2>
<p>Line up the bottom edge with the nearest print and leave the curved top free. Take a black-and-white photo. If the outlines run together, widen the gap or remove the closest frame. Switch back to colour to check the red.</p>
<h2>What if the room already has a lot of colour?</h2>
<p>Try the plainest patch of wall first. Look at the colours inside the reflection as well as those beside it. A bright duvet can act like a second poster.</p>
<h2>Will it work for full outfit photos?</h2>
<p>That depends on how far you can step back and how much of the surface is clear. Measure your available distance before deciding. For a room-wide shot with friends, compare <a href="/blogs/convex-mirror-bedroom-placement">a convex selfie mirror</a>.</p>
<p><a href="/products/diet-coke-mirror">See the Diet Coke mirror and check its silhouette</a>.</p>`
  },
  {
    handle:"cafe-selfie-mirror-ideas",
    title:"How to plan a cafe selfie corner with a custom quote mirror",
    excerpt:"Start with a spot out of the queue, check the view behind the person taking the photo and choose a line short enough to read on a phone.",
    image:{url:"/images/hero/hero-convex-bookstore.jpg",altText:"Red-rimmed convex mirror reflecting people and bookshelves in a shop"},
    contentHtml:`
<p>Picture two friends waiting for iced coffee. One spots the mirror. The other takes a step back to get both of them in frame. Now the person carrying a tray has to wait. A good photo corner starts with that step backwards.</p>
<h2>Where should the mirror go?</h2>
<p>Try a side wall near a bench or a quiet corner beyond the counter. Walk the route from the till to the busiest table. If it crosses the spot where someone would stand for a photo, choose another wall.</p>
<p>Look at the shop in the image above. The shelves tell you where you are even without a sign. In a cafe, a row of cups, a painted arch or a distinctive lamp can do the same job.</p>
<h2>What should you write on a custom mirror?</h2>
<p>Pick one thing regulars recognise. If people come for the filter coffee, try “One more degree coffee?” If they stay for hours, try “Still on our first cup.” For a table that always fills up, try “Saved you a seat.”</p>
<p>Print the line on paper at the intended size. Take a photo from the customer’s spot and shrink it to a phone thumbnail. If the last word disappears behind a shoulder, shorten the line or change its position.</p>
<h2>How big is an 18-inch mirror?</h2>
<p>The JUZTMIRRORS Custom Quote Convex Mirror measures 18 inches across, about 45.7 cm. A circle that size helps you check wall space. The curve determines how much of the cafe shows in the reflection.</p>
<h2>Should the cafe name appear twice?</h2>
<p>If your sign is already legible in the photo, use the mirror for a house phrase. If the background could be anywhere, try the cafe name instead. Check a daytime shot and an evening shot before choosing.</p>
<p><a href="/products/custom-quote-convex-mirror">Explore the custom quote mirror</a> or <a href="/blogs/convex-mirror-bedroom-placement">learn how to check a curved reflection</a>.</p>`
  }
].map(guide=>({...guide,id:"studio-"+guide.handle,blogHandle:"studio",blogTitle:"Studio Journal",publishedAt:"2026-12-16T12:00:00+05:30"}));
