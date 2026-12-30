# Waiba Expense Tracker

A simple, responsive front-end **Waiba Expense Tracker** built as a **BCA 2nd Semester Web Development Mini-Project** using pure HTML5, CSS3, Vanilla JavaScript (ES6), DOM Manipulation, and browser `localStorage`.

## Short Description

This web application helps students and individuals record, edit, delete, search, filter, and analyze their daily **personal expenses** in **Nepalese Rupees (NPR / Rs.)**. Each registered user has isolated expense records saved locally in the browser.

## Main Features

- **5 Linked HTML5 Pages** with a consistent navigation bar, mobile hamburger menu, and footer.
- **User Authentication (`localStorage`):** Register (prevents duplicate emails), login validation, inline status messages, active session display, "Remember my email", "Show password", and logout.
- **Per-User Expense Isolation:** Expenses are linked to the logged-in user's `userId`.
- **Expense CRUD (`items.html`):** Add, view (persists across refresh), edit, and delete personal expenses.
- **Search & Filters:** Live search by title/note, category dropdown filter, dynamic month filter, and live record counter (`textContent`).
- **4-Card Dashboard (`dashboard.html`):**
  - Total Expenses (`Rs.`)
  - This Month's Expenses (`Rs.`)
  - Total Transactions
  - Highest Spending Category
- **Visual Summaries:** Category-wise spending bars (plain HTML/CSS), Monthly Summary table, Recent 5 Expenses list, and read-only Expense History table.
- **Safe DOM Rendering:** User-typed text is inserted with `document.createElement()` and `textContent` to prevent broken HTML or injection.
- **Responsive Design:** Adapts cleanly to desktop and mobile screens (`@media (max-width: 768px)`).

## Technologies Used

- HTML5 (Semantic tags, forms, validation attributes, lists, tables, media)
- CSS3 (External stylesheet, all 10 selector types, box model, Flexbox, CSS Grid, transitions, responsive media query)
- JavaScript ES6 & DOM Manipulation
- Browser `localStorage`
- Git & GitHub

## Pages Included

| Page | Purpose |
|---|---|
| `index.html` | Home page with hero, features, ordered guide, and walkthrough video |
| `login.html` | Login, registration, and active session panel |
| `items.html` | Manage expenses (add, edit, delete, search, filter, counter) |
| `dashboard.html` | 4 summary cards, category bars, monthly summary, recent 5, history table |
| `contact.html` | About project, objectives, technologies, developer card, and demo contact form |

## Folder Structure

```text
personal-expense-tracker/
├── index.html
├── login.html
├── items.html
├── dashboard.html
├── contact.html
├── css/
│   └── style.css
├── js/
│   ├── script.js
│   ├── auth.js
│   └── expenses.js
├── assets/
│   ├── images/
│   │   ├── hero-budget.png
│   │   ├── feature-track.png
│   │   ├── feature-dashboard.png
│   │   ├── login-banner.png
│   │   └── about-student.png
│   └── videos/
│       └── tracker-demo.mp4   (add your short screen-recording MP4 here)
├── plan.md
├── progress.md
└── README.md
```

## How to Run Locally

1. Download or clone this repository.
2. Open `index.html` in any modern web browser (Chrome, Edge, Firefox) — or use the **Live Server** extension in VS Code.
3. Go to **Login**, create a demo account, and start adding expenses on the **Expenses** page.
4. Visit **Dashboard** to see your calculated summaries.

## Known Limitations

- Data is stored **only in the current browser's `localStorage`** (not synced across devices or browsers).
- Authentication uses **plain-text passwords in `localStorage`** and is strictly for **academic demonstration** — not suitable for real-world security.
- Focuses exclusively on **expenses** (no income tracking or remaining balance calculations).
- The Contact form validates inputs locally and **does not send real emails**.
- Currency is fixed to **NPR (Rs.)**.
- `assets/videos/tracker-demo.mp4` must be placed locally before final submission (see note in `progress.md`).

## GitHub Repository

- **Repository URL:** *(Add your public GitHub repository link after pushing, e.g., `https://github.com/<username>/personal-expense-tracker`)*
- **Live GitHub Pages URL:** *(Add after enabling Pages in repository Settings)*
"# Waiba-Expense-Tracker" 
