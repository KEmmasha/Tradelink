const fs = require('fs');

const appCssPath = 'c:/Users/LENOVO/Desktop/Internship/Trade-Link/Front-end/src/App.css';
let appCss = fs.readFileSync(appCssPath, 'utf8');

const dashCssPath = 'c:/Users/LENOVO/Desktop/Internship/Trade-Link/Front-end/src/pages/Dashboard.css';
let dashCss = fs.readFileSync(dashCssPath, 'utf8');

// The new CSS specifically for Enquiries and Saved Pros
const newCss = `
/* ==========================================================================
   ENQUIRIES & SAVED PROS REDESIGN
   ========================================================================== */
.dash-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dash-enquiry-card {
  background: #ffffff;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  padding: 24px;
  cursor: pointer;
  transition: box-shadow 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.dash-enquiry-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  border-color: #CBD5E1;
  transform: translateY(-2px);
}

.dash-enquiry-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
  border-bottom: 1px solid #F1F5F9;
  padding-bottom: 16px;
}

.dash-enquiry-card-pro {
  display: flex;
  align-items: center;
  gap: 16px;
}

.dash-enquiry-avatar-wrapper {
  position: relative;
}

.dash-enquiry-img {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #F8FAFC;
}

.dash-enquiry-avatar {
  width: 56px;
  height: 56px;
  background: #1E3A8A;
  color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 20px;
}

.dash-enquiry-pro-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dash-enquiry-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dash-enquiry-name-row b {
  font-size: 16px;
  color: #1E293B;
}

.dash-verified-badge {
  color: #0D9488;
  font-size: 18px;
}

.dash-enquiry-trade {
  font-size: 14px;
  color: #64748B;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}

.dash-enquiry-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #1E293B;
  font-weight: 600;
}

.dash-enquiry-rating svg {
  color: #F59E0B;
}

.dash-enquiry-time {
  font-size: 13px;
  color: #94A3B8;
}

.dash-status-badge {
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  text-transform: capitalize;
  display: inline-block;
}

.dash-status-pending { background: #FEF3C7; color: #F59E0B; border: 1px solid #FDE68A; }
.dash-status-quoted { background: #EFF6FF; color: #1E3A8A; border: 1px solid #BFDBFE; }
.dash-status-accepted, .dash-status-completed { background: #F0FDFA; color: #0D9488; border: 1px solid #99F6E4; }
.dash-status-cancelled { background: #FEF2F2; color: #EF4444; border: 1px solid #FECACA; }

.dash-enquiry-card-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dash-enquiry-title {
  font-size: 18px;
  font-weight: 600;
  color: #1E293B;
  margin: 0;
}

.dash-enquiry-msg {
  font-size: 15px;
  color: #475569;
  line-height: 1.5;
  margin: 0;
}

.dash-enquiry-quote-box {
  background: #F8FAFC;
  border-left: 4px solid #1E3A8A;
  border-radius: 4px 8px 8px 4px;
  padding: 16px;
  margin-top: 8px;
}

.dash-enquiry-quote-amount {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 8px;
}

.dash-enquiry-quote-amount span {
  font-size: 13px;
  text-transform: uppercase;
  color: #64748B;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.dash-enquiry-quote-amount strong {
  font-size: 24px;
  color: #1E3A8A;
}

.dash-enquiry-quote-msg {
  font-size: 15px;
  color: #475569;
  margin: 0;
}

.dash-enquiry-card-footer {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #F1F5F9;
  padding-top: 16px;
}

.dash-enquiry-action-text {
  font-size: 14px;
  font-weight: 600;
  color: #1E3A8A;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: gap 0.2s;
}

.dash-enquiry-card:hover .dash-enquiry-action-text {
  gap: 8px;
}

/* SAVED PROS */
.dash-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.dash-saved-pro-card {
  background: #ffffff;
  border: 1px solid #E2E8F0;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.dash-saved-pro-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.dash-saved-pro-card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 24px;
}

.dash-saved-pro-avatar-wrapper {
  margin-bottom: 16px;
}

.dash-saved-pro-img {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #F8FAFC;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.dash-rec-avatar.dash-large {
  width: 88px;
  height: 88px;
  background: #1E3A8A;
  color: #ffffff;
  font-size: 28px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.dash-saved-pro-name-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-bottom: 4px;
}

.dash-saved-pro-name-row b {
  font-size: 18px;
  color: #1E293B;
}

.dash-saved-pro-trade {
  font-size: 14px;
  color: #64748B;
  margin: 0 0 12px 0;
}

.dash-saved-pro-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  background: #F8FAFC;
  padding: 6px 12px;
  border-radius: 999px;
}

.dash-saved-pro-rating {
  font-weight: 700;
  color: #1E293B;
  display: flex;
  align-items: center;
  gap: 4px;
}

.dash-saved-pro-rating svg {
  color: #F59E0B;
}

.dash-saved-pro-reviews {
  color: #64748B;
}

.dash-saved-pro-actions {
  display: flex;
  gap: 12px;
}

.dash-btn-secondary {
  flex: 1;
  background: #ffffff;
  border: 1px solid #CBD5E1;
  color: #1E293B;
  font-weight: 600;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 14px;
}

.dash-btn-secondary:hover {
  background: #F8FAFC;
  border-color: #94A3B8;
}

.dash-icon-btn-destructive {
  background: #ffffff;
  border: 1px solid #FECACA;
  color: #EF4444;
  padding: 12px 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dash-icon-btn-destructive:hover {
  background: #FEF2F2;
}

@media (max-width: 640px) {
  .dash-enquiry-card-header {
    flex-direction: column;
    align-items: stretch;
  }
  .dash-status-badge {
    align-self: flex-start;
  }
}
`;

// Remove old styles from Dashboard.css to prevent conflicts
dashCss = dashCss.replace(/\.dash-enquiry-row[\s\S]*?\.dash-status-cancelled.*?}/, '');
dashCss = dashCss.replace(/\.dash-saved-pro-card[\s\S]*?\.dash-icon-btn-outline.*?}/, '');
dashCss = dashCss.replace(/\.dash-status-badge[\s\S]*?\.dash-status-cancelled.*?}/, '');

fs.writeFileSync(dashCssPath, dashCss);

// Inject into App.css safely
if (appCss.includes('ENQUIRIES & SAVED PROS REDESIGN')) {
  appCss = appCss.replace(/\/\* ==========================================================================\s*ENQUIRIES & SAVED PROS REDESIGN\s*========================================================================== \*\/[\s\S]*/, newCss);
} else {
  appCss += '\n' + newCss;
}

fs.writeFileSync(appCssPath, appCss);
console.log("Successfully updated App.css and Dashboard.css");
