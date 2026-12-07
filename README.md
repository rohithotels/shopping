# Quick Shopping — Layout 3 Marketplace Homepage

A responsive, multi-category e-commerce storefront built with HTML, CSS and vanilla JavaScript.

## Included
- Responsive desktop, tablet and mobile marketplace homepage
- Product search that matches English and Hindi product names
- English/Hindi toggle for product names and main navigation labels
- Category browsing, filters, sorting and product quick-view
- Product cards, sale labels, ratings, wishlist and cart quantity controls
- Cart and wishlist persistence using browser localStorage
- Demo checkout form with order summary
- Prescription upload gate only for the sample product marked `prescription: true`
- Newsletter and account form demo interfaces

## Run locally
Open `index.html` in a browser. For best results, use VS Code with the Live Server extension.

## GitHub Pages
1. Open **Settings → Pages**.
2. Choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then Save.

## Important production notes
This is a frontend demonstration. Checkout does not process real payments or send orders to a server. Authentication is not connected. Product images are remote Unsplash URLs. Prescription upload is a client-side demo gate only; it does not securely store, validate, or transmit documents. Before accepting real orders, connect a backend, secure prescription handling, inventory/order management, authentication, and a payment gateway. Replace the example support email and phone number before launch.

## Project files
- `index.html` — homepage and UI structure
- `styles.css` — responsive design and styling
- `app.js` — search, filters, cart, wishlist, modals and checkout demo
- `products.js` — editable sample product catalogue
