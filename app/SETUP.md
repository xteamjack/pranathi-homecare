# Pranathi Website — Setup & Deployment

## Local Preview
Open `index.html` directly in a browser. Everything works offline except the enquiry form submission.

## Enquiry Form → Google Sheets (one-time setup)

1. **Create a Google Sheet**
   - Name the first row headers:  
     `Timestamp | Name | Email | Phone | City | Country | Service | Message`

2. **Add the Apps Script**
   - In the Sheet: Extensions → Apps Script
   - Replace any existing code with:

   ```javascript
   function doPost(e) {
     try {
       var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
       var data  = JSON.parse(e.postData.contents);
       sheet.appendRow([
         new Date(),
         data.name, data.email, data.phone,
         data.city, data.country, data.service, data.message
       ]);
       return ContentService
         .createTextOutput(JSON.stringify({ result: 'success' }))
         .setMimeType(ContentService.MimeType.JSON);
     } catch (err) {
       return ContentService
         .createTextOutput(JSON.stringify({ result: 'error', error: err.toString() }))
         .setMimeType(ContentService.MimeType.JSON);
     }
   }
   ```

3. **Deploy as Web App**
   - Click Deploy → New Deployment → Type: Web App
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Copy the Web App URL

4. **Paste the URL into `js/main.js`**
   - Line 3: Replace `YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` with your URL

## Deploy to GitHub Pages

1. Create a new GitHub repository (e.g. `pranathi-homecare`)
2. Push the contents of this `app/` folder to the `main` branch root
3. In repo Settings → Pages → Source: **Deploy from branch** → `main` / `/ (root)`
4. Your site will be live at `https://<your-username>.github.io/pranathi-homecare/`

## Customise

| What to change | Where |
|---|---|
| Phone number | `index.html` — search `98765 43210` |
| Email address | `index.html` — search `care@pranathi.in` |
| Cities served | Footer section |
| Team photos & names | `#team` section in `index.html` |
| Hero image | `css/styles.css` — `.hero-bg` background-image |
| Brand color | `css/styles.css` — `--primary` variable |
