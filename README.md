# Pay Period Spending

A one-screen spending app for two phones. Type a purchase, tap **Subtract**, and the big number shows what's left until the next payday. Purchases are saved to a Google Sheet you own, so both phones always show the same balance.

- **The app** (this repo) is hosted free on GitHub Pages.
- **The data** lives in your Google Sheet, behind a small Google Apps Script (`Code.gs`).
- **A family PIN** keeps strangers out. **A payday PIN** (yours only) is needed to start a new pay period.

Setup takes about 15 minutes, once.

---

## A. Set up the Google Sheet (the "database")

1. On your laptop, go to **sheets.new** to create a blank Google Sheet. Name it **Pay Period Spending**.
2. In the sheet, click **Extensions → Apps Script**.
3. Delete everything in the editor, then paste in the whole contents of **`Code.gs`** from this repo.
4. At the top of the code, change the two PINs:
   - `FAMILY_PIN`: both of you type this once on each phone.
   - `PAYDAY_PIN`: only you know this one.

   Click the **Save** (disk) icon.
5. Click **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone

   Click **Deploy**. Google asks you to authorize: choose your account, then **Advanced → Go to (project name) (unsafe)**, then **Allow**. It says "unsafe" only because it's your own script that Google hasn't reviewed.
6. Copy the **Web app URL**. It ends in `/exec`.

## B. Put the app on GitHub

1. On github.com, click **New repository**. Name it `spending` and set it to **Public** (free GitHub Pages needs a public repo; your purchases are not in it, only the app code). Click **Create repository**.
2. Click **uploading an existing file**, drag in every file from this folder, and click **Commit changes**.
3. Open **`config.js`** in the repo and click the pencil (edit) icon. Paste your Web app URL between the quotes in place of `PASTE_YOUR_GOOGLE_SCRIPT_URL_HERE`. Click **Commit changes**.
4. Go to **Settings → Pages**. Under "Branch," pick **main** and **/(root)**, then click **Save**.
5. After a minute or two, your app is at **`https://YOUR-USERNAME.github.io/spending/`**.

## C. Put it on both iPhones

1. Open the app link in **Safari**.
2. Tap the **Share** button, then **Add to Home Screen**. It gets its own icon.
3. Open it from the home screen, tap your name, and enter the family PIN. You only do this once per phone.

## D. Every payday

1. Do the budget as usual: move money to Account 1, and let the auto transfers go out.
2. Open the app and tap **Payday** at the bottom.
3. Enter the spending money now in Payroll, plus your payday PIN, then tap **Start**. Both phones reset to that amount.

Since you're logging every purchase (groceries and fuel included), enter what's actually in Payroll after the transfers. If the gas bill hasn't auto-deducted yet, subtract it first.

Whatever the app shows on the next payday is about what's left over to sweep to savings.

---

## Good to know

- **Undo:** tap Undo next to a purchase, then Delete to confirm.
- **Refunds:** enter them with a minus sign, like `-20`.
- **Seeing everything:** every purchase is a row in the sheet's **Purchases** tab (date, amount, who). Each payday is a row in **Periods**. Old pay periods stay there for your records.
- **Updates:** the app checks for new entries every 20 seconds, and whenever you switch back to it.
- **Names:** the setup screen offers *Matt* and *Staci*. To change them, edit the two `data-n` buttons in `index.html`.
- **Changing the Google code later:** in Apps Script, go to **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**. This keeps the same URL, so `config.js` doesn't need to change.
- **Lost phone or new PIN:** change `FAMILY_PIN` in Apps Script, redeploy as above, then tap **Change name or PIN** on each phone.
