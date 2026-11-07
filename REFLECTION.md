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