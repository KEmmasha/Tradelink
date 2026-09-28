# Customer Dashboard UI/UX Guidelines

These guidelines focus purely on the visual layer of your customer dashboard. By applying these CSS patterns, you can achieve a highly polished, modern, and cohesive look without altering any of your React logic or data fetching.

## 1. Global CSS Variables (The Foundation)
Using CSS variables at the root level ensures that your colors and spacing remain perfectly consistent across the dashboard.

```css
:root {
  /* Brand Colors */
  --brand-primary: #e5762f;
  --brand-primary-hover: #c25e20;
  
  /* Dark Sidebar Theme */
  --sidebar-bg: #020b1c;
  --sidebar-text: #ffffff;
  --sidebar-text-muted: #94a3b8;
  --sidebar-border: rgba(255, 255, 255, 0.1);
  --sidebar-hover: rgba(255, 255, 255, 0.05);

  /* Main Layout Colors */
  --bg-canvas: #f8fafc;
  --bg-card: #ffffff;
  
  /* Text Colors */
  --text-main: #1e293b;
  --text-muted: #64748b;
  
  /* UI Elements */
  --border-light: #e2e8f0;
  --shadow-card: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
  --shadow-hover: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
  --radius-md: 8px;
  --radius-lg: 16px;
}
```

## 2. Sidebar & Navigation Polish
The sidebar anchors the dashboard. Using the deep blue (`#020b1c`) creates a premium contrast against the lighter main content.

**Key Improvements:**
*   **Active States:** Use a left-border indicator rather than a full background fill to keep it elegant.
*   **Hover States:** Use subtle opacity shifts (`rgba(255, 255, 255, 0.05)`) so it doesn't clash with the dark background.

```css
.dash-sidebar {
  background-color: var(--sidebar-bg);
  color: var(--sidebar-text);
  /* Remove right borders when using a dark sidebar to avoid harsh lines */
  border-right: none; 
}

.dash-sidebar-link {
  color: var(--sidebar-text-muted);
  border-radius: var(--radius-md);
  transition: all 0.2s ease-in-out;
}

.dash-sidebar-link:hover {
  background-color: var(--sidebar-hover);
  color: var(--sidebar-text);
}

/* Elegant Active State */
.dash-sidebar-link.dash-active {
  background-color: rgba(229, 118, 47, 0.15); /* Faint orange */
  color: var(--brand-primary);
  border-left: 3px solid var(--brand-primary);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
}
```

## 3. Main Canvas & Card Structures
Cards should feel "lifted" from the background canvas. 

**Key Improvements:**
*   **Consistent Padding:** Ensure all cards use identical padding (e.g., `24px`) so the grid aligns perfectly.
*   **Soft Shadows:** Ditch heavy borders in favor of soft, diffused shadows.

```css
.dash-main {
  background-color: var(--bg-canvas);
}

.dash-card, .dash-stat-card, .dash-panel {
  background-color: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
  box-shadow: var(--shadow-card);
  padding: 24px;
  transition: transform 0.2s, box-shadow 0.2s;
}

/* Optional: Slight lift effect on stat cards */
.dash-stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-hover);
}
```

## 4. Typography & Hierarchy
Establish a clear visual hierarchy so users instantly know what to read first.

**Key Improvements:**
*   **Muted Subtitles:** Use `--text-muted` and a slightly smaller font size for secondary information.
*   **Crisp Headings:** Reduce letter-spacing slightly on large headings for a modern look.

```css
.dash-stat-card h2, .dash-hero h1 {
  color: var(--text-main);
  letter-spacing: -0.02em;
  font-weight: 700;
}

.dash-sub, .dash-enquiry-info p, .dash-sidebar-user p {
  color: var(--text-muted);
  font-size: 0.875rem; /* 14px */
  line-height: 1.5;
}
```

## 5. Status Badges & Interactive Elements
Status badges are critical in a dashboard for scanning information quickly.

**Key Improvements:**
*   **Pill Shape:** Use `border-radius: 999px` to make them perfectly rounded.
*   **Pastel Backgrounds:** Use high-contrast, pastel colors for status indicators.

```css
.dash-status-badge {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

/* Beautiful Status Colors */
.dash-status-pending  { background: #fef3c7; color: #b45309; }
.dash-status-quoted   { background: #e0f2fe; color: #0369a1; }
.dash-status-accepted { background: #dcfce7; color: #15803d; }
.dash-status-completed{ background: #f1f5f9; color: #475569; }
.dash-status-cancelled{ background: #fee2e2; color: #b91c1c; }
```

## 6. Search Bar & Buttons
Inputs should look clickable but unobtrusive until focused.

**Key Improvements:**
*   **Focus Rings:** Always provide a visual cue when an input is active.
*   **Seamless Search:** Match the search bar background to the canvas, so it blends perfectly into the top bar.

```css
.dash-search {
  background-color: var(--bg-canvas);
  border-radius: 999px;
  padding: 10px 16px;
  border: 2px solid transparent;
  transition: all 0.2s ease;
}

.dash-search:focus-within {
  background-color: var(--bg-card);
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px rgba(229, 118, 47, 0.1);
}

.dash-btn-orange {
  background-color: var(--brand-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  padding: 10px 20px;
  font-weight: 600;
  transition: all 0.2s;
}

.dash-btn-orange:hover {
  background-color: var(--brand-primary-hover);
  transform: translateY(-1px);
}
```
