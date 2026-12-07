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
In `CartPage`, `handlePlaceOrder` calls `placeOrders(user, cart, details)` in `services/orders.js`. It groups the cart lines by `vendorId` and writes one order document per vendor in a single `writeBatch`, with `status: 'Received'` and `createdAt: serverTimestamp()`. Then `clearCart()` empties the cart and `navigate('/orders')` opens the Orders page. `OrdersPage` uses `useMyOrders`, which calls `subscribeToMyOrders` (an `onSnapshot` query on `studentUid`). Firestore pushes the new orders to the page, so there is no `setOrders` in the place-order code: the listener updates the state itself.

**2. Why is `orders` a top-level collection, and why copy `vendorName`, item name and price into the order?**
Orders belong to a student and to a vendor, not inside one menu, and a top-level collection lets me query all of one student's orders with `where('studentUid', '==', uid)`. The vendor name, item names and prices are copied into the order so it stays a record of what was bought and at what price, even if the vendor later renames the shop or changes a price.

**3. Personal feature (digit 5, daily special with countdown): where is it stored and what reads it?**
It is stored at `vendors/{vendorId}/menu/{itemId}` with `special: true` and `specialEndsAt` (a Firestore Timestamp). `useVendorMenus` and `useVendor` read it with `onSnapshot`, and `useCountdown(item.specialEndsAt)` in `SpecialBanner` and `SpecialCard` turns it into the live "Ends in HH:MM:SS". Changing `specialEndsAt` in the console updates the countdown without a refresh.

**Bug I hit:** the first seed failed with "Missing or insufficient permissions" because the Firestore rules were not open. I changed the rules to allow read and write for now (test mode) and seeding worked. I also had a duplicate `useNavigate` import in `CartPage.jsx` after merging the new code into my old file, which I removed.
