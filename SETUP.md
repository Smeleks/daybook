# Set up sync and the Apple Calendar feed

This takes about 15 minutes, once. You need a free **Supabase** account, which is the online database that keeps your devices in step. Everything here works on Supabase's free plan.

What you get:
- The same reminders, lists, notes and plan on every device you sign in on. Changes show up on other open devices within a second or two.
- A private calendar link. Subscribe to it in Apple Calendar and the blocks you plan in Daybook appear there too.

> Supabase sometimes renames buttons. If one isn't exactly where described, look for the closest match.

---

## 1. Create the project
1. Go to **supabase.com** and sign up (with your **personal** email or GitHub).
2. Click **New project**. Give it a name (`daybook`), choose a region near you, and set a database password. You won't need the password for Daybook, but keep it somewhere safe.
3. Wait a minute or two while it starts up.

## 2. Create the tables
1. In the left sidebar, open **SQL Editor** and click **New query**.
2. Open `supabase/schema.sql` from this folder, copy all of it, paste it in, and click **Run**.
3. You should see "Success. No rows returned".

## 3. Turn on sign-in by email code
Daybook signs you in with a 6-digit code sent by email, which works inside the iPhone Home Screen app too. No password needed.

1. Go to **Authentication → Emails** (or **Email Templates**).
2. Open the **Magic Link** template and add this line to the message body:
   ```
   Your Daybook code: {{ .Token }}
   ```
   Click **Save**.
3. Do the same for the **Confirm signup** template. It's used the very first time you sign in.
4. Go to **Authentication → URL Configuration** and set **Site URL** to your Daybook address, for example `https://your-username.github.io/daybook/`.

## 4. Add the calendar feed
1. In the left sidebar, open **Edge Functions** and click **Deploy a new function → Via Editor**.
2. Name it exactly `calendar`.
3. Delete the sample code, paste in everything from `supabase/functions/calendar/index.ts`, and click **Deploy**.
4. Open the function's **Details/Settings** and turn **off** "Enforce JWT verification" (also called "Verify JWT"), then save.
   Apple Calendar can't sign in, so the feed is protected by the long secret token in its link instead.

<details><summary>Prefer the command line?</summary>

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase functions deploy calendar --no-verify-jwt
```
</details>

## 5. Connect Daybook to the project
1. Go to **Project Settings → API Keys** and copy the **publishable** key (`sb_publishable_…`). On older projects it's called the **anon public** key (`eyJ…`).
2. Copy your **Project URL** (`https://xxxx.supabase.co`). It's on the project's home page, or under **Project Settings → Data API**.
3. Open `config.js` and paste them in:
   ```js
   window.DAYBOOK_CONFIG = {
     supabaseUrl: 'https://xxxx.supabase.co',
     supabaseAnonKey: 'sb_publishable_xxxxxxxx',
   };
   ```
   These two values are safe to publish: sign-in and the database rules from step 2 keep your data private.
   **Never** paste the `service_role` or `secret` key anywhere in Daybook.
4. Upload **index.html** and **config.js** to your GitHub repository, replacing the old `index.html`.

## 6. Sign in on each device
1. Open Daybook and click **Sync & Calendar** in the sidebar.
2. Enter your email, click **Email Me a Code**, and type the 6-digit code from the email.
3. On your **first** device, everything already there is uploaded.
   On **another** device that already has items, Daybook asks:
   - **OK:** add this device's items to your account too.
   - **Cancel:** replace this device's items with your account's.

   For a new phone with nothing in it yet, Daybook simply downloads your account.

The sidebar shows **● Synced** when everything is up to date.

## 7. Show your plan in Apple Calendar
Open **Sync & Calendar** in Daybook, then:

- **iPhone or iPad:** tap **Add to Apple Calendar → Subscribe**.
- **Mac:** click **Add to Apple Calendar**, or click **Copy Link**, then in Calendar choose **File → New Calendar Subscription**, paste the link, and click **Subscribe**.
  - Set **Location** to **iCloud** so the calendar also appears on your iPhone.
  - Set **Auto-refresh** to **Every 5 minutes**.

You'll get a calendar called **Daybook** with every reminder that has a date **and** a time: everything you plan on the Day Planner, plus timed reminders. It covers the last 60 days onward. Finished items show a ✓.

- **Changes:** edits made in Daybook appear in Calendar after its next refresh. On iPhone that's usually within 15–60 minutes, because Apple decides how often subscribed calendars refresh.
- **Read-only:** the feed only goes from Daybook into Calendar. Events you add in Apple Calendar don't come back into Daybook.
- **Privacy:** anyone who has the link can see your planned blocks. If it leaks, click **Make a New Link** in Daybook, then delete and re-add the subscription.

**Check the feed:** open the copied link in a browser. You should see text starting with `BEGIN:VCALENDAR`. If you get a 401 error instead, JWT verification is still on (step 4.4).

---

## Good to know
- **Pausing:** free Supabase projects pause after about a week with no activity. Daily use keeps it awake. If it pauses, open the Supabase dashboard and click **Restore**; your data is kept.
- **Email limits:** Supabase's built-in email sends only a few sign-in emails per hour. That's plenty for one person. If a code doesn't arrive, wait a few minutes and check spam.
- **Offline:** Daybook keeps working offline and syncs when you reconnect.
- **When two devices change the same item,** the most recent change wins.
- **Signing out** stops syncing on that device. Its data stays there, and stays in your account.
- **Backups:** **Export** still works and is a good habit now and then.
