# AI_USAGE.md

Student: Insan Ali Saiful Ali (2415455), BICS 3301 Section 03

## Tool used
Claude (Anthropic) as a tutor and step-by-step helper. No Copilot or other AI tools inside VS Code.

## Log

| Week | What I asked | What the AI gave | How I checked it |
|------|--------------|------------------|------------------|
| 1-2 | No AI used | n/a | I followed the lab sheets and wrote the code myself. |
| 3 | Blank page error: I took a screenshot of the browser console (SyntaxError, missing `ErrorMessage` export) and asked Claude to explain it. | It pointed to `Status.jsx` not exporting `ErrorMessage`. | I saved the file, re-pasted the code and confirmed the page loaded. |
| 3 | Step-by-step instructions for Lab 3 (fetch with loading/error, cart, checkout form, router prep). I asked for instructions and typed/pasted every file myself. | Ordered file contents (Status, MenuItemCard, CartItem, CheckoutForm, vendors.json) and index.css additions. | Ran the app, tested add to cart, validation errors and the retry button. Found a blank page (missing `ErrorMessage` export, file unsaved) and fixed it. |
| 3 | Help with Git: two clones of the same repo (`campuseatsss` and `campuseatsss-2415455`) and the "embedded repository" warning. | Commands to check the remote and untrack the nested folder. | Checked `git status`, `git remote -v` and the GitHub page myself. One piece of advice (copying files into a "stray" folder) was wrong and I did not follow it once I saw both folders were the same repo. |
| 4 | Step-by-step for Lab 4: React Router routes, CartProvider/useCart context, useLocalStorage, useVendors, personal feature (countdown). | File contents, in order, with explanations. | Ran it. Fixed wrong-folder commands, missing `react-router` install, and six empty files. Checked with `Get-ChildItem src -Recurse -File \| Where-Object Length -eq 0`. Tested refresh keeps the cart, deep links and the 404 page. |
| 5 | Step-by-step help for Lab 5: Firebase Auth setup, AuthProvider/useAuth, login and register pages, protected routes, and the login-gated daily special. I created each file myself. | File contents in order, and a note on setting the user right after login. | Tested sign-up, login, wrong password, duplicate email, refresh and the protected-route redirect in the browser. I also fixed a missing `useCart` import in Header and an unsaved `App.jsx` myself. |
| M1 | Help creating the component tree diagram for Section 2.1. | A Graphviz diagram of App, Layout, pages and components. | Checked every box and arrow against my `src` folder. |
| M1 | Help drafting and cleaning up the wording and layout of the report. | A draft report and tidier wording. | Replaced the content with my own shop data, screenshots, tests, bug and reflection, and checked each claim against my code. |
| 6 | I followed the Lab 6 sheet (Part B). I asked Claude to turn the sheet's steps into ordered files for my own CampusEats project: connect Firestore, seed the demo data, read vendors and menus live with `onSnapshot`, place orders (one per vendor), change the pickup time and cancel an order. I also asked for my personal feature (the daily special countdown stored in Firestore) and for help with errors. | The services layer (`vendors.js`, `orders.js`), hooks for the live reads, edits to my existing cart files, and the personal feature files. | I ran it against my real Firestore. I changed a price, an order status and `specialEndsAt` in the console and watched the page update without a refresh. One thing the AI got wrong: it said the database would be in test mode, but my first seed failed with "Missing or insufficient permissions", so I had to open the rules myself. I also removed a duplicate `useNavigate` import after merging new code into my `CartPage`. |
| 7 | I followed the Lab 7 sheet (Part B). I asked Claude to turn the sheet's steps into ordered files that fit my own CampusEats project: profiles and roles, `RoleRoute`, vendor application and admin approval, the vendor dashboard, and the Firestore security rules. I also asked for my personal feature (the vendor sets today's special and its end time from the dashboard), for help with an import error, for the Rules Playground test cases, and for help writing the Week 7 reflection answers. | The lab sheet's code adapted to my project, a `SpecialControl` component and service functions for my personal feature, the `firestore.rules` file, the Playground test list, and a draft of the reflection answers. | I tested every role in the browser (student, vendor, admin), then published the rules and proved allowed and denied requests in the Rules Playground. I fixed a missing `VendorOrders.jsx` import error, lost my admin password and created a new admin account, and removed an extra shop that the vendor application created, then set `ownerUid` myself. One thing the AI got wrong: it did not warn me that the vendor application creates a second shop next to my own, so the dashboard could pick the wrong one. |


## Rules I followed
- I wrote or pasted the code myself and read each file before saving it.
- I ran the app after every step and fixed errors from the browser console and terminal.
- I can explain every file in my repo.
