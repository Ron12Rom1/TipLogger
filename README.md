# Japanika Tip Tracker

**A simple way to keep track of your restaurant tips, shifts, and earnings.**

Japanika Tip Tracker helps you record the tips you earn after each shift and understand how your earnings change over time. It can show your monthly progress, hourly average, strongest shifts, and more.

- **No account required**
- **No subscription**
- **Your shift records stay on your device**
- **Works as an Android app or in a desktop web browser**

> **Important:** Your information is stored locally on the device and browser where you use the app. It does not automatically sync between your phone and computer. Export a backup regularly so you can restore your information if you change devices or clear app/browser data.

---

## Quick navigation

- [Download and install](#download-and-install)
- [Getting started](#getting-started)
- [App sections](#app-sections)
- [Settings and appearance](#settings-and-appearance)
- [Backing up and restoring your data](#backing-up-and-restoring-your-data)
- [Privacy and data storage](#privacy-and-data-storage)
- [Frequently asked questions](#frequently-asked-questions)
- [Help and feedback](#help-and-feedback)

---

## Download and install

There are two ways to use Japanika Tip Tracker.

### Option 1: Install the Android app

This is the easiest option if you want to use the tracker on your Android phone.

1. Open the [TipLogger GitHub repository](https://github.com/Ron12Rom1/TipLogger).
2. Find **`app-debug.apk`** in the list of repository files.
3. Open the file and choose **Download**.
   - You can also use [this direct APK download link](https://github.com/Ron12Rom1/TipLogger/raw/refs/heads/main/app-debug.apk).
4. When the download finishes, open the APK from your notification or your phone's Downloads folder.
5. If Android asks for permission to install apps from that source, allow it for your browser or file manager, then continue with the installation.
6. Open **Japanika Tip Tracker**.

Android may show a warning because the APK is downloaded outside Google Play. Only install it if you trust the source and intended to download this app.

**Updating the app:** Download and install the newer APK when one is provided. If Android offers an update option, use it. Do not uninstall the existing app first unless you have exported a backup; uninstalling can remove the app's locally stored data.

### Option 2: Use it on a computer

You can run the web version in a modern browser such as Chrome, Edge, or Firefox.

1. Open the [TipLogger GitHub repository](https://github.com/Ron12Rom1/TipLogger).
2. Select **Code**, then **Download ZIP**.
3. Extract the downloaded ZIP file.
4. Open the extracted folder, then open **`www`**.
5. Double-click **`index.html`** to open the app in your browser.

The web app does not need an account or a server. Once the files are downloaded, the app itself can be used offline. The app's font styling may make a request to Google Fonts when an internet connection is available.

**Keep using the same browser and browser profile.** Your records are saved in that browser's local storage. Opening the app in another browser, another browser profile, or another computer will not automatically bring your records with it.

---

## Getting started

When you first open the app, you will see the **Overview** page.

To start tracking your tips:

1. Select **Add shift**.
2. Enter the date of the shift.
3. Enter the total tips you received.
4. Choose the shift type.
5. Enter how many hours you worked.
6. Add a note if you want to remember something about the shift.
7. Save the shift.

The new shift will be included in your totals and statistics.

### Shift details

Each shift can contain:

| Field | What to enter |
|---|---|
| Date | The date you worked |
| Tip amount | Your tips for that shift, in Israeli shekels (₪) |
| Shift type | Morning, Early Evening, or Late Evening |
| Hours | How long you worked; enter more than 0 and no more than 24 hours |
| Notes | Optional details you want to remember |

You can enter fractional hours too. For example, `5.5` means five and a half hours.

The app remembers your preferred default shift type, so you do not have to choose it every time.

---

## App sections

### 1. Overview

The Overview page gives you a quick picture of your earnings.

It includes:

- **Tips this month:** The total tips recorded for the current calendar month.
- **All-time total and shift count:** The total tips and number of shifts in your complete log.
- **Average per shift:** Your average tips per shift for the current month.
- **Per hour this month:** Current-month tips divided by the hours recorded for that month.
- **Hours this month:** The total hours you have logged during the current month.
- **Best shift this month:** Your highest-tip shift in the current month.
- **Monthly target:** Your progress toward the monthly goal.
- **Amount remaining:** How much more you need to reach the goal.
- **Daily pace:** The approximate amount per remaining day needed to reach the goal by the end of the month.
- **Latest shifts:** A quick look at your four most recent shifts.
- **Average tips by weekday:** Compares your average tips across the days of the week.

#### Changing your monthly goal

On the Overview page, edit the **Goal** amount. The progress bar, remaining amount, and daily pace will update automatically.

The default monthly goal is **₪3,000**. You can change it whenever you like.

### 2. Shift history

The Shift history page contains the shifts you have recorded, with the newest shifts shown first.

- Choose **All months** to see your complete history.
- Choose a specific month to show only shifts from that month.
- Select a shift to expand its details.
- Use **Edit** to change a shift.
- Use **Delete** to remove a shift. To prevent accidental deletion, tap the Delete button again when it asks you to confirm.
- If there are many shifts, use **Show more** to load more entries.

The bottom of the history list shows the number of shifts and the total tips for the selected view.

### 3. Insights & stats

The Insights page helps you understand your earning patterns.

It includes:

- **Median tip:** The middle tip amount when all shifts are sorted by tip amount. This is less affected by unusually large or small shifts than a simple average.
- **Best shift ever:** Your highest recorded tip amount.
- **Shifts per week:** Your average number of logged shifts per calendar week across the period covered by your records.
- **Tip brackets:** Shows how many shifts fall into each tip range:
  - Under ₪100
  - ₪100–199
  - ₪200–299
  - ₪300–499
  - ₪500+
- **Weekday vs weekend:** Compares Friday–Saturday shifts with Sunday–Thursday shifts, including shift count, total tips, average tips, and tips per hour.
- **Top shifts:** Your five highest-tip shifts.

These statistics are calculated from the shifts currently saved in the app.

---

## Settings and appearance

Open Settings using the sliders/settings icon near the top of the app.

### Appearance

- **Theme:** Choose System, Light, or Dark.
  - System follows your device's appearance setting.
  - Light uses a light background.
  - Dark uses a dark background.
- **Blackout:** Enables a pure-black background in dark mode.
- **App colour:** Choose one of the available colour palettes: Olive, Ocean, Plum, Cherry, Charcoal, or Sunset.

### Preferences

- **Default shift type:** Choose which shift type is selected automatically when you add a new shift.
- **Splash screen:** Turn the opening Japanika screen on or off.
- **Reduce animations:** Reduces movement and animated number effects.

### Reset settings

**Reset settings** restores appearance and preference settings to their defaults. It does **not** delete your shifts or monthly goal.

You must tap the reset option again when prompted to confirm.

### Delete all data

**Delete all data** permanently removes the shifts, notes, monthly goal, and settings stored by the app.

The app asks you to confirm this action by entering:

`DELETE`

This action cannot be undone. Export a backup first if you might need your information later.

---

## Backing up and restoring your data

Backups are important because your information is stored locally on your device.

Open **Settings → Your data** to find the backup options.

### Export backup

Choose **Export backup** to create a backup containing:

- All recorded shifts and their notes
- Your monthly goal
- Your appearance and preference settings

Depending on where you are using the app, you can:

- **Android app:** Save a backup file in `Documents/TipBackups`, or use **Share** to send the backup through an available app.
- **Computer browser:** Download a `.jtips` backup file, or copy the backup text.

Keep the backup somewhere safe, such as a computer or a cloud storage service you trust.

### Restore backup

Choose **Restore backup** when you want to load a backup you previously exported.

1. Open **Settings → Your data → Restore backup**.
2. Select your `.jtips` backup file, or paste the backup text into the text area.
3. Choose **Restore**.
4. Check that your shifts and goal appear correctly.

Older `.json` backup files are also accepted.

> **Warning:** Restoring a backup replaces the shifts, monthly goal, and settings currently in the app. It does not merge the backup with your existing shifts. Export a backup of your current data first if you may want to keep it.

### Moving your records to a new phone or computer

1. On the old device, export a backup.
2. Transfer the backup file to the new device. You can use the Android Share option, a cable, email, or a cloud storage service.
3. Install or open Japanika Tip Tracker on the new device.
4. Open **Settings → Your data → Restore backup**.
5. Select the transferred backup file and restore it.

The app does not sync data automatically, so repeat this process whenever you want to move your records between devices.

---

## Privacy and data storage

Japanika Tip Tracker is designed to keep your shift records on your device.

- There is no account or sign-in.
- The app does not include ads or analytics.
- Your shifts, notes, monthly goal, and settings are stored locally by the app.
- Your entries are not uploaded by the app to an online account or server.
- Backups are sent or saved only to the destination you choose.
- The app loads its fonts from Google Fonts when available. This means Google receives a normal request for those font files, which can include information such as your IP address.
- Your phone's own backup service may include app data depending on your Android settings.

**Please export backups regularly.** Clearing browser data, resetting the browser, uninstalling the app, or losing the device may cause locally stored information to be lost.

---

## Frequently asked questions

### Do I need to create an account?

No. You can start recording shifts immediately.

### Does the app work offline?

Yes. The app itself does not need an internet connection after it has been downloaded. The web version may request its fonts from Google Fonts when internet access is available.

### Will my phone and computer show the same shifts?

No. Each installation or browser profile stores its own data. Use Export backup and Restore backup to transfer your records.

### What happens if I update or reinstall the Android app?

Installing an update over the existing app should normally keep its local data. Uninstalling the app can remove that data, so export a backup before reinstalling or changing devices.

### Can I change a shift after saving it?

Yes. Open Shift history, expand the shift, and choose Edit.

### Can I delete just one shift?

Yes. Open Shift history, expand the shift, and tap Delete twice to confirm.

### Does Reset settings delete my shifts?

No. Reset settings only resets appearance and preferences. Use Delete all data if you intentionally want to erase everything.

### What is the difference between Reset settings and Delete all data?

- **Reset settings:** Restores the app's appearance and preferences to their defaults. Your shifts and monthly goal remain.
- **Delete all data:** Erases your shifts, notes, monthly goal, and settings.

### What currency does the app use?

The app displays tip amounts in Israeli shekels (₪).

---

## Help and feedback

If you find a problem or have an idea for improving the app, open the [GitHub repository](https://github.com/Ron12Rom1/TipLogger) and use its Issues section to report it.

When reporting a problem, include:
- What you were trying to do
- What you expected to happen
- What actually happened
- Whether you were using the Android app or the browser version

Do not include a backup file or personal shift information in a public issue.

---

**Japanika Tip Tracker** — log your shifts, follow your progress, and keep your tip history safe.
