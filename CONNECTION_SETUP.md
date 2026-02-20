# Fixing "Connection Failed" – Kodbank Database

The app needs a **MySQL database**. If you see "connection failed" or "Database connection error", do this:

## 1. Get your Aiven MySQL details

1. Log in to [Aiven Console](https://console.aiven.io/).
2. Open your **MySQL** service (or create one).
3. Go to **Connection information**.
4. Note:
   - **Host** (e.g. `my-db-abc123.aivencloud.com`)
   - **Port** (e.g. `12345`)
   - **User** (e.g. `avnadmin`)
   - **Password**
   - **Database** (e.g. `defaultdb`)

## 2. Edit the `.env` file

In the `kodbank` folder, open `.env` and replace the placeholders with your real values:

```env
DB_HOST=my-db-abc123.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=your-actual-password
DB_NAME=defaultdb
```

Save the file.

## 3. (Optional) Use SSL (recommended for Aiven)

Aiven often requires SSL:

1. In Aiven Console → your MySQL service → **Connection information**, download the **CA certificate** (e.g. `ca.pem`).
2. Save it in the `kodbank` folder as `ca.pem`.
3. In `.env` add:

```env
DB_SSL=1
```

If you put the certificate somewhere else, set the path:

```env
DB_SSL=1
DB_CA_PATH=C:\path\to\ca.pem
```

## 4. Create the tables

From the `kodbank` folder run:

```bash
npm run setup-db
```

You should see: `Database setup completed successfully!`

## 5. Start the app

```bash
npm start
```

- If the database is correct, the console will show: **Database connected successfully**.
- If it still fails, the console will show the exact error (e.g. wrong host, password, or SSL).

## 6. Open the app in the browser

Use the URL the server prints, e.g. **http://localhost:3000**.  
Do **not** open the HTML files directly (e.g. from File Explorer); the connection only works when the app is served by the Node server.

---

**Quick checklist**

- [ ] `.env` has real `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (no `your-` placeholders).
- [ ] You ran `npm run setup-db` after setting `.env`.
- [ ] You start the app with `npm start` and open **http://localhost:3000** in the browser.
