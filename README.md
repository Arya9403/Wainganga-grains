# Wainganga Grains — Website Code

This is the complete code for your own website. You can save it and run it
yourself on your computer **without Muse**, and you can also put it online.

- Brand: **Wainganga Grains** — Pure Grains. Real Goodness. (sourced from Bhandara)
- Phone / WhatsApp: **+91 9403616281**
- Email: **aryamore9403@gmail.com**
- UPI ID: **aryamore9403@okhdfcbank** (Arya More)
- Delivery: all over India, ₹49, FREE above ₹999

---

## 1. How to run the website yourself (with the backend — recommended)

### One-time setup
1. **Install Node.js** — download the "LTS" version from https://nodejs.org and install it.
   (Node.js is the software that runs the backend file `server.js`.)
2. **Unzip** this zip file. You will get a folder called `wainganga-grains-website`.
3. Open that folder and open a terminal inside it:
   - Windows: open the folder, click in the address bar at the top, type `cmd`, and press Enter.
   - Mac: right-click the folder and choose **New Terminal at Folder**
     (or right-click inside the folder and choose **Open in Terminal**).

### Every time you run it
In the terminal, run these two commands:

```
npm install
npm start
```

- `npm install` is needed only the first time (it downloads the backend library).
- `npm start` starts both the website and the backend.

Then open in your browser:

- **Website:** http://localhost:3000
- **Admin (to see orders):** http://localhost:3000/admin.html

To stop the server, press **Ctrl + C** in the terminal.
Keep the terminal window open while the website is running — that window is your backend.

> `localhost` means "my own computer". This link works only on your computer.
> To show the website to the world, you need online hosting (see section 5).

---

## 2. Running only the frontend (without the backend)

You can also open the website by double-clicking `index.html`, or by using the
**Live Server** extension in VS Code.

**But please note:** without the backend,
- The website will show, and the cart and checkout will work,
- **Orders will NOT be saved** (no `orders.json` file is created, and the admin page stays empty),
- The customer will be asked to confirm the order on WhatsApp instead (the website will tell them).

So for real orders, always use the `npm start` method.

---

## 3. What is the backend? (in simple words)

The website has two parts:

| Part | File | What it does |
|---|---|---|
| **Frontend** (what the customer sees) | `index.html`, `css/styles.css`, `js/app.js`, `admin.html` | Products, cart, checkout, UPI pay button |
| **Backend** (works behind the scenes) | `server.js` | Serves the website + saves the orders |

The backend (`server.js`) does this:

1. The customer places an order → the order is sent to the backend.
2. The backend saves the order in the **`orders.json`** file
   (this file is in the same folder — it is your order diary).
3. You open **admin.html** and enter the password → you see all the orders.
4. A UPI order first stays **"pending verification"**. Check the money in your
   UPI/bank app, then click **"Mark UPI payment received"** on the admin page.
   Only then treat the order as confirmed — this protects you from fake payment screenshots.
5. You can also change the order status: `new → confirmed → dispatched → delivered`.

### Admin password
- Default password: **`wainganga123`** — **please change it!**
- To change it, start the server like this:
  - Mac/Linux terminal: `ADMIN_PASSWORD=your-new-password npm start`
  - Windows PowerShell: `$env:ADMIN_PASSWORD="your-new-password"; npm start`
- Without the password, nobody can see your orders.

---

## 4. How to change prices / UPI / phone / email

Everything is in **one place**: the `CONFIG` section at the top of the `js/app.js` file.

There you can change:
- **Prices and pack sizes** for each rice (1/5/10/25 kg)
- **UPI ID:** `aryamore9403@okhdfcbank`
- **Phone:** `+91 9403616281`
- **Email:** `aryamore9403@gmail.com`
- Delivery charge (₹49) and the free-delivery limit (₹999)
- Coupon codes (WELCOME10, FAMILY15, BULK20)

Save the file and refresh the browser — done.
(Note: the email and phone are also written in the footer in `index.html`, so change them there too.)

---

## 5. How to put the website online (free hosting)

### Option A — With the backend (recommended, orders will be saved)
Use **Render** (https://render.com). It is free, and the frontend and backend run together.

**First, put the code on GitHub:**
1. Create an account at https://github.com (if you don't have one).
2. Create a **New repository** and name it `wainganga-grains-website`.
3. Open the repository and click **Add file → Upload files**.
   (If the repository is empty, you may also see an "uploading an existing file" link.)
4. Drag in all the files from your `wainganga-grains-website` folder.
   - ⚠️ Do **not** upload the `node_modules` folder, and do **not** upload `orders.json`.
5. Click **Commit changes**.

**Then deploy on Render:**
1. Sign up at https://render.com using your GitHub account.
2. In the dashboard, click **New → Web Service**.
3. Select your `wainganga-grains-website` repository and click **Connect**.
4. Fill in these settings:
   - **Name:** `wainganga-grains`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type / Plan:** **Free**
5. Add an environment variable:
   - Key: `ADMIN_PASSWORD`
   - Value: your own new, strong password (do not keep the default)
6. Click **Create Web Service / Deploy** and wait 2–3 minutes.
   When it shows "Live", you will get a public link like
   `https://wainganga-grains.onrender.com` — share that link with your customers.
7. Test it: open the link, place a test order, then open the link with
   `/admin.html` added at the end and log in with your new password.
   The order should appear there.

**Important — free plan limits:**
- On Render's free plan, the website goes to sleep after 15 minutes with no
  visitors, and the first visit after that takes about 1 minute to wake up.
- The `orders.json` file can be reset when the free service restarts, so orders
  saved only in that file can be lost. Keep the WhatsApp order confirmation as a
  backup, check the admin page regularly, and later add a database (see section 6)
  so orders are always safe.

**Railway** (https://railway.app) is another option that works in a similar way:
create a project from your GitHub repository, set the start command to `npm start`,
and add the `ADMIN_PASSWORD` environment variable.

### Option B — Frontend only (orders will not be saved)
Drag and drop the folder onto **Netlify** (https://netlify.com) or **Vercel**
(https://vercel.com). The website will go online, but orders will come only
through WhatsApp confirmation, and the admin page will not work.

---

## 6. Next steps (as the business grows)

1. **Razorpay** (https://razorpay.com) — a real payment gateway. With it, UPI/card
   payments are confirmed automatically and you don't need to check screenshots
   manually. This needs a Razorpay merchant account + KYC.
2. **Database** (for example, the MongoDB Atlas free tier) — instead of
   `orders.json`, so orders are never lost and can be seen from anywhere.
3. **Your own domain** (for example, waingangagrains.in) — it can be connected
   to your hosting.

---

## 7. Safety notes (please read)

- **Change the admin password** — do not keep the default.
- **Never send `orders.json` to anyone** — it contains your customers' names,
  phone numbers and addresses. It is also not public on the website
  (the backend blocks access to it).
- Keep a **backup** of `orders.json` from time to time in a safe place.
- Confirm an order only after **checking the UPI money yourself** in your bank app.
- Never share your UPI PIN, OTP or bank password with anyone.

---

## List of files

```
wainganga-grains-website/
├── index.html          ← the website (home page)
├── admin.html          ← your orders page (password protected)
├── server.js           ← the backend (saves orders)
├── orders.json         ← all orders are saved here
├── package.json        ← backend settings
├── README.md           ← this guide
├── css/styles.css      ← design / colours
├── js/app.js           ← products, prices, cart, checkout (CONFIG is here)
└── assets/hero-banner.png  ← homepage main image (with the original logo)
```

If something doesn't work, first check: Is Node.js installed? Did you run
`npm install`? Is there a red error in the terminal? If you are still stuck,
ask Babu. 🌾
