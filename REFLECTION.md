# REFLECTION.md
Student: Insan Ali Saiful Ali (2415455), BICS 3301 Section 03

## What I built (Weeks 1-4)
CampusEats with my own shop (Aizen, KLCC). Components and props, lists with keys, a cart, a checkout form with validation, vendor data loaded with fetch, React Router pages, a cart saved in localStorage, and my personal feature: a daily special with a live countdown.

## What I learned
- **State belongs with whoever needs it.** The cart started in App, but Header, the menu and the cart page all needed it. Moving it into `CartProvider` and reading it with `useCart` removed the prop passing.
- **Derived values are not state.** The cart count and total are calculated with `reduce` from the cart, so they cannot drift out of sync.
- **Effects need cleanup.** `useVendors` aborts its fetch, and `useCountdown` calls `clearInterval`, so nothing keeps running after the page changes.
- **The URL is state too.** The selected vendor is now `useParams` on `/vendor/:id`, not `useState`.

## What went wrong and how I fixed it
- **Blank page:** `Status.jsx` did not export `ErrorMessage` (and the file was unsaved). The console showed a SyntaxError that pointed at the import.
- **Empty files:** six files were 0 bytes after saving wrongly. I found them with a PowerShell command that lists zero-length files.
- **Wrong folder:** I ran npm commands in the repo root instead of the project folder, which created a stray `node_modules`. I removed it and reran in the correct folder.
- **Two clones of the same repo:** Git warned about an embedded repository. I checked `git remote -v` in both folders, found they were the same remote, and excluded the nested one.

## What I would do differently
- Keep one clone and check `pwd` before running commands.
- Run `npm run lint` and the app after every file, not at the end of the lab.
- Commit smaller and more often instead of one big commit per lab.

## What I still find hard
- Remembering which hook goes where (state vs effect vs context) without looking at my own code.
- Deciding when something should be lifted to a parent or moved into Context.


## Week 5: Firebase Authentication

- **Auth state lives in one place.** `AuthProvider` listens with `onAuthStateChanged` and shares `user` and `loading` through context, so any component reads it with `useAuth()` instead of passing props.
- **Protected routes.** `ProtectedRoute` waits for `loading`, then sends guests to `/login` and brings them back to the page they wanted. Cart and Orders are inside it.
- **A race I had to handle.** After login, the redirect could run before the auth listener updated `user`, so the protected page bounced me back to login. I fixed it by calling `setUser(credential.user)` straight after `signInWithEmailAndPassword` and the Google sign-in.
- **Friendly errors.** `authErrors.js` turns Firebase codes such as `auth/invalid-credential` and `auth/email-already-in-use` into plain messages.
- **Secrets stay out of Git.** The Firebase config is in `.env.local`, which `.gitignore` excludes, and I never commit it.
- **Bugs I hit:** `useCart` import missing in `Header.jsx`, and `App.jsx` unsaved, which crashed the app with "useAuth must be used inside AuthProvider".
- **Personal feature:** the daily special is shown only to logged-in users, and guests see "Log in to see today's special".


## Week 6: Cloud Firestore

**1. What happens from "Place order" to the Orders page?**
When I press Place order, `handlePlaceOrder` in `CartPage` calls `placeOrders` in `services/orders.js`. That function groups the cart by vendor and saves one order per vendor in a single batch, so either all orders are saved or none. Each order starts with status `Received` and a server timestamp. After that the cart is cleared and I go to `/orders`. The Orders page uses `useMyOrders`, which listens to Firestore with `onSnapshot`. When the new orders are saved, Firestore sends them to the page by itself, so I never call `setOrders` after placing an order.

**2. Why is `orders` a top-level collection, and why copy `vendorName`, item names and prices into the order?**
An order belongs to a student and a vendor, not to one menu. A top-level collection lets me ask for "all orders where `studentUid` is mine" in one query. I copy the vendor name, item names and prices into the order so it stays a record of what was bought. If the vendor renames the shop or changes a price later, the old order does not change.

**3. Personal feature (5, daily special with countdown)**
The special is saved on the menu item at `vendors/{vendorId}/menu/{itemId}` with `special: true` and `specialEndsAt` (a Firestore Timestamp). `useVendorMenus` reads it live, and `useCountdown(item.specialEndsAt)` turns it into "Ends in HH:MM:SS" in `SpecialBanner` and `SpecialCard`. When I change `specialEndsAt` in the console, the countdown updates without a refresh.

**Bugs I hit:** My first seed failed with "Missing or insufficient permissions" because the rules were not open, so I opened them. After merging new code into `CartPage.jsx` I had a duplicate `useNavigate` import, which I removed.

## Week 7: Roles, Security Rules and Cloud Storage

**1. One rule explained line by line.**
The vendor's update rule for orders:
`allow update: if signedIn() && resource.data.vendorOwnerUid == request.auth.uid && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status']);`
`signedIn()` checks that someone is logged in. `resource.data.vendorOwnerUid == request.auth.uid` checks that the logged-in person is the owner of the shop this order belongs to, so students and other vendors are stopped here. The last part, `diff(...).affectedKeys().hasOnly(['status'])`, allows changing only the `status` field, so even the right vendor cannot change the items or the total. If any one of the three conditions is false, Firestore denies the update.

**2. Who can read and write what.**
| Collection | Who reads | Who writes |
|---|---|---|
| users | the user themself and admins | the user can create their own profile as a student and update it without changing their role; admins can update and delete |
| vendors | anyone can read approved shops; owners and admins can read the others | a user can apply for a shop (not approved yet); the owner can update their shop but not change `approved` or `ownerUid`; admins can do everything |
| menu | anyone | only the shop owner or an admin |
| orders | the student who placed it, the vendor who owns it, and admins | a student can create their own order; the vendor can change only `status`; the student can change only `pickupTime` or cancel, and only while the order is `Received` |

**3. Why is hiding the vendor buttons in React not enough?**
Hiding buttons only changes what the page shows. Anyone can open the browser console (F12) or call Firestore directly and try to change a menu price, because code running in the browser cannot be trusted. What really stops them are the Firestore rules, because Google checks every request on its own servers. The menu rule only lets the shop owner or an admin write, so a student gets `permission-denied`. I proved this in the Rules Playground.

**Personal feature (5) in Week 7:** the vendor sets today's special and its end time from the dashboard (`SpecialControl`), which writes `special` and `specialEndsAt` on the menu item. The menu rule lets only the shop owner or an admin write, and I showed a student being denied in the Playground (`fig-3-2-feature-rule.png`).

**Bugs I hit:** The dashboard could pick the wrong shop, because the vendor application created a second shop document. I deleted it and set `ownerUid` on my own shop, Aizen. I also forgot an admin password, so I registered a new account and set its role to admin in the console.


## Week 8: Performance, Testing and Firebase Hosting

**1. My tests (12 tests, all passing with `npm run test:run`)**
- `validateCheckout` (3 tests): accepts a valid order, reports every missing field, and rejects a pickup time outside opening hours. It would catch a bug where an empty name or a 11 pm pickup is accepted.
- `MenuItemCard` (3 tests): shows the name and the price with two decimals, calls `onAdd` with the item when Add to cart is clicked, and disables the button when the item is sold out. It would catch a wrong price format or a sold-out dish that can still be ordered.
- `ProtectedRoute` (2 tests): a guest is sent to the login page and a signed-in user sees the page. It mocks `useAuth`, so no real Firebase is used. It would catch a bug that lets a guest open the Orders page.
- Personal feature, `features.test.js` (4 tests, with `vi.useFakeTimers`): the countdown shows "2 h 5 min", "under 1 min" and "ended", and never goes below zero. It would catch a wrong countdown or a negative time after the special has ended.

**2. Deployment**
I ran `npm run build`, then `firebase login`, and created `firebase.json` with `"public": "dist"` and a rewrite of every path to `/index.html`, plus `.firebaserc` for my project `campuseatsss-2415455`. Then `npm run deploy` uploaded the app and my `firestore.rules`. My live URL is https://campuseatsss-2415455.web.app. Problem I hit: `firebase init hosting` failed with "Failed to make request to gstatic.com/firebasejs/releases.json" and created no files, because my network cut the connection. I fixed it by creating `firebase.json` and `.firebaserc` by hand and running `npm run deploy`, which worked. The rewrite in `firebase.json` is what makes a deep link like `/orders` open directly instead of giving a 404.

**3. Performance**
With the React Profiler I found that every `MenuItemCard` re-rendered when I added one item to the cart, because `VendorPage` created new item objects on every render, which defeated `memo`. I wrapped the list in `useMemo`, and the other cards were skipped (the commit went from 10.7 ms to 3.5 ms). I also used `useCallback` for the cart functions and `React.lazy` so the dashboard, admin and seed pages are separate files in the build.

**4. One decision from Weeks 5–8 I would make differently** (change this to your own opinion)
I would put `ownerUid` and `vendorOwnerUid` into my data model from Week 6, instead of adding them in Week 7. Adding them later meant I had to re-seed my shops, fix `ownerUid` by hand, and place new orders because old orders could not be found by the vendor. Planning who owns each document from the start, together with the security rules, would have saved time.