# Guest photo wall — backend setup (free, uses your Google account)

Google Sheets can't store image files, so this uses a **Google Sheet
for the log** + a **Drive folder for the actual photos**, glued together
with a small Apps Script. Takes about 5 minutes.

1. Go to [sheets.google.com](https://sheets.google.com) → create a new
   blank spreadsheet. Name it something like "Invitation Guest Photos".

2. In the sheet, go to **Extensions → Apps Script**. A code editor opens.

3. Delete the placeholder code and paste in the contents of `Code.gs`
   (in this folder).

4. Click **Deploy → New deployment**.
   - Click the gear icon next to "Select type" → choose **Web app**.
   - Description: anything, e.g. "Guest photo wall".
   - Execute as: **Me**.
   - Who has access: **Anyone**.
   - Click **Deploy**.
   - The first time, Google will ask you to authorize the script —
     click through the "unverified app" warning (it's your own script).

5. Copy the **Web app URL** it gives you (ends in `/exec`).

6. Paste that URL into `.env` at the project root, as
   `VITE_PHOTO_SCRIPT_URL=...` (restart `npm run dev` afterwards).

7. Rebuild/redeploy your site. Uploaded photos will now appear as rows
   in your Sheet and files in a "Invitation Guest Photos" Drive folder,
   and every guest visiting the site will see the shared photo wall.

**Notes**
- Free tier limits: Apps Script web apps handle a moderate amount of
  traffic fine for a wedding invite, but very large images should be
  compressed client-side if you expect a lot of guests uploading
  full-resolution phone photos.
- If you'd rather not manage this yourself, a small managed service
  (e.g. Cloudinary's free tier, or Supabase Storage) would need far
  less setup than Apps Script — happy to wire that in instead if you
  change your mind.
