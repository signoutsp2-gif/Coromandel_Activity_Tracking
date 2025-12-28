# Coromandel International KKD Plant
## Digital Logistics Tracking System - User Guide

---

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [Getting Started](#getting-started)
3. [Operator Guide (Mobile App)](#operator-guide-mobile-app)
4. [Supervisor/Manager Guide (Web Portal)](#supervisormanager-guide-web-portal)
5. [Common Scenarios](#common-scenarios)
6. [Troubleshooting](#troubleshooting)
7. [FAQs](#faqs)

---

## 🎯 System Overview

### Purpose
Digitize bagging, stacking, loading, and stock movements at Coromandel International KKD Plant to provide real-time visibility, reduce manual errors, and improve dispatch efficiency.

### Key Benefits
- ✅ **60% faster** activity recording
- ✅ **99% accuracy** in bag/MT reconciliation
- ✅ **<5 min latency** for live visibility
- ✅ **Offline capability** for uninterrupted operations
- ✅ **Real-time dashboards** for decision making

### User Roles

| Role | Access | Primary Functions |
|------|--------|-------------------|
| **Operator** | Mobile App | Record activities, capture data |
| **Supervisor** | Web Portal | Review, approve, monitor operations |
| **Manager** | Web Portal | View dashboards, generate reports, analytics |
| **Admin** | Web Portal | User management, system configuration |

---

## 🚀 Getting Started

### Test Credentials

**Supervisor (Web Portal):**
- Username: `supervisor1`
- Password: `test123`
- Name: Rajesh Kumar

**Operators (Mobile App):**
- Operator 1: `operator1 / test123`
- Operator 2: `operator2 / test123`
- Operator 3: `operator3 / test123`

### First Time Login
1. Open the application (Web browser or Mobile app)
2. Click "Register" if you don't have an account
3. Fill in your details and select your role
4. Login with your credentials
5. You'll be automatically redirected to the appropriate interface

---

## 📱 Operator Guide (Mobile App)

### Overview
The mobile app is designed for operators working on the ground at BP1 and BP2 platforms. It works offline and syncs automatically when network is available.

### Main Screen
After login, you'll see 17 activity type cards:

1. **Unload/Load Empty HDPE Bales**
2. **Lift Empty Bales (EOT)**
3. **Bagging & Stacking**
4. **Bagging Direct to Truck**
5. **Bagging Direct to Wagon**
6. **De-stacking & Truck Loading**
7. **De-stacking & Wagon Loading**
8. **Returns from Weigh Bridge**
9. **Off-Spec Shifting**
10. **Shift to Godown**
11. **Godown to BP Replenishment**
12. **Truck Loading from Godown**
13. **Wagon Loading from Godown**
14. **Stock Transfer (Platforms)**
15. **Miscellaneous Handling**
16. **Loading via Conveyor Belt**
17. **Restacking**

### Recording an Activity

#### Step 1: Select Activity Type
Tap on the appropriate activity card from the home screen.

#### Step 2: Fill Product Details
- **Product Code**: Enter product code (e.g., UREA-50)
- **Product Name**: Enter full name (e.g., Urea 50kg Bags)

#### Step 3: Enter Quantities
- **Bags**: Number of bags (must be positive integer)
- **MT**: Metric tons (must be positive decimal)

#### Step 4: Location & Logistics
- **Platform**: Select BP1 or BP2
- **Bay/Loading Point**: Enter bay number (e.g., B01, B02)
- **Vehicle ID**: Enter truck/wagon number (if applicable)
- **Shift**: Select A, B, or C

#### Step 5: Time Tracking
- Tap **START** button when beginning the activity
- System automatically captures start timestamp
- Tap **END** button when completing the activity
- System automatically captures end timestamp

#### Step 6: Exceptions (if any)
- Toggle **Off-Spec Material?** if applicable
  - Enter quantity in MT
- Toggle **Returns/Issues?** if applicable
  - Enter return reason in text field

#### Step 7: Submit
- Tap **Submit Activity** button
- Activity is saved locally immediately
- Syncs to server when network is available

### Offline Mode
- ✅ App works completely offline
- 📱 Activities stored locally on device
- 🔄 Auto-sync every 60-120 seconds when online
- ⚠️ "Sync Now" button for manual sync
- 🟢 Green badge = Synced
- 🟡 Yellow badge = Pending sync

### Best Practices for Operators
1. Always start/end time tracking accurately
2. Double-check quantities before submitting
3. Enter vehicle numbers for truck/wagon activities
4. Report exceptions immediately
5. Sync periodically when network is available
6. Keep bay numbers consistent (B01, B02, etc.)

---

## 💻 Supervisor/Manager Guide (Web Portal)

### Dashboard Overview

#### Main Dashboard (`/portal`)
Your central control panel showing:

**Key Metrics (Top Cards):**
- Total Bagging (MT) - Last 24 hours
- Total Stock (Bags) - Both platforms
- Pending Approvals
- Exceptions Count

**Visual Analytics:**
- Bar Chart: Live bagging by platform (BP1 vs BP2)
- Pie Chart: Stock distribution

**Platform Details:**
- BP1 Card: Live bagging, stock bags, stock MT
- BP2 Card: Live bagging, stock bags, stock MT

**Recent Activities Table:**
- Last 8 activities
- Activity type, operator, platform, quantities, status
- Color-coded status badges

**Quick Actions:**
- Navigate to Activities, Reports, Products, Settings

#### Auto-Refresh
Dashboard automatically refreshes every 30 seconds to show latest data.

---

### Activities Management (`/portal/activities`)

#### Features
- **Search**: By product name or operator username
- **Filters**:
  - Platform: All / BP1 / BP2
  - Status: All / Submitted / Synced / Approved
- **Summary Cards**: Total activities, bags, MT
- **Detailed Cards**: Full activity information

#### Activity Card Information
- Activity type and status badge
- Platform and bay number
- Product details (name, code)
- Operator name
- Quantities (bags and MT)
- Timestamps
- Vehicle information (if applicable)
- **Exception Banner**: Highlighted in red for off-spec/returns

#### Supervisor Actions
- Review submitted activities
- Approve activities (status changes to APPROVED)
- Correct entries with reason logging
- Monitor exceptions

---

### Reports & Analytics (`/portal/reports`)

#### Available Reports
1. **Shift Summary** (Default)
   - Activities by shift, platform, type
   - Total bags and MT
   - Operator performance

2. **Stock Ledger** (Coming)
   - Opening stock
   - Additions
   - Issues
   - Closing stock

3. **Dispatch Summary** (Coming)
   - Truck dispatch details
   - Wagon dispatch details

4. **Exceptions Report** (Coming)
   - Off-spec materials
   - Returns analysis

#### Generating Reports

1. **Select Report Type**: Choose from dropdown
2. **Set Date**: Enter date in YYYY-MM-DD format
3. **Apply Filters**:
   - Platform: All / BP1 / BP2
   - Shift: All / A / B / C
4. **Click "Generate Report"**
5. **View Results**: Summary cards + detailed table
6. **Export CSV**: Download report for offline analysis

#### Report Insights
- Total activities count
- Total bags processed
- Total MT handled
- Breakdown by shift, platform, activity type

---

### Products & Vehicles (`/portal/products`)

#### Products Tab
**Current Products:**
- Urea 50kg Bags (UREA-50)
- DAP 50kg Bags (DAP-50)
- NPK Complex 50kg Bags (NPK-50)
- Muriate of Potash 50kg (MOP-50)
- Single Super Phosphate 50kg (SSP-50)
- Calcium Ammonium Nitrate 25kg (CAN-25)
- Zinc Sulphate 50kg (ZN-SULF)

**Add New Product:**
1. Click + button
2. Enter Product Code
3. Enter Product Name
4. Submit

#### Vehicles Tab
**Current Vehicles:**
- Trucks: TN-37-AB-1234, TN-37-BC-5678, etc.
- Wagons: WGN-KKD-001, WGN-KKD-002, etc.

**Add New Vehicle:**
1. Click + button
2. Select Type (Truck/Wagon)
3. Enter Identifier
4. Submit

---

### Settings (`/portal/settings`)

#### Account Information
- View your username
- Display name
- Role
- Account status

#### System Information
- Platform: Coromandel International
- Plant: KKD Plant
- Version: 1.0.0

#### Platform Status
- BP1: Active
- BP2: Active

#### Actions
- Logout button

---

## 📚 Common Scenarios

### Scenario 1: Rush Order - High Volume Day
**Situation**: Urgent order requires 150 MT dispatch in 4 hours

**Steps:**
1. Operators record activities in real-time
2. Multiple operators work parallel on different bays
3. Supervisor monitors dashboard for live progress
4. Manager views total MT completed vs target
5. Quick approvals for faster dispatch

**Result**: Real-time visibility helps coordinate resources efficiently

---

### Scenario 2: Shift Handover
**Situation**: End of Shift A, beginning of Shift B

**Steps:**
1. Shift A operators complete pending activities
2. Submit all restacking and stock transfer activities
3. Supervisor reviews and approves Shift A work
4. Shift B operators see updated stock status
5. Manager views shift-wise report for handover notes

**Result**: Seamless transition with accurate stock counts

---

### Scenario 3: Exception Handling
**Situation**: Off-spec material detected during bagging

**Steps:**
1. Operator toggles "Off-Spec Material" in form
2. Enters quantity (e.g., 1.5 MT)
3. Submits activity
4. Exception appears in red on supervisor dashboard
5. Supervisor initiates corrective action
6. Logs corrective action in system

**Result**: Quick identification and resolution of quality issues

---

### Scenario 4: Wagon Loading via Conveyor
**Situation**: Loading 900 bags into wagon using conveyor belt

**Steps:**
1. Operator selects "Loading via Conveyor Belt"
2. Enters product: UREA-50, 900 bags, 45 MT
3. Platform: BP2, Bay: B03
4. Vehicle: WGN-KKD-003
5. Start tracking → End tracking → Submit
6. Supervisor sees activity on dashboard immediately

**Result**: Automated tracking of conveyor operations

---

### Scenario 5: Returns from Weigh Bridge
**Situation**: Truck returns due to moisture content issue

**Steps:**
1. Operator selects "Returns from Weigh Bridge"
2. Enters details: 100 bags, 5 MT
3. Toggles "Returns/Issues"
4. Enter reason: "Quality issue - moisture content high"
5. Submits activity
6. Exception flagged for quality team

**Result**: Documentation of quality issues for corrective action

---

### Scenario 6: Godown Replenishment
**Situation**: BP needs stock from godown

**Steps:**
1. Operator selects "Godown to BP Replenishment"
2. Enters product and quantity
3. Destination platform and bay
4. Records movement
5. Stock automatically updated in system

**Result**: Accurate stock tracking across locations

---

## 🔧 Troubleshooting

### Mobile App Issues

**Problem**: Activities not syncing
- **Solution**: Check internet connection, tap "Sync Now" button

**Problem**: Can't start activity tracking
- **Solution**: Ensure all required fields are filled

**Problem**: Vehicle ID required error
- **Solution**: This activity type requires vehicle information

**Problem**: Negative quantity error
- **Solution**: Quantities must be positive numbers

### Web Portal Issues

**Problem**: Dashboard not loading
- **Solution**: Refresh page, check internet connection

**Problem**: Can't see recent activities
- **Solution**: Ensure operators have submitted activities

**Problem**: Charts not showing
- **Solution**: Clear browser cache, refresh page

**Problem**: Report generation failed
- **Solution**: Check date format (YYYY-MM-DD)

### Login Issues

**Problem**: Invalid username/password
- **Solution**: Verify credentials, use test accounts if needed

**Problem**: Redirected to wrong page
- **Solution**: Check your role assignment

---

## ❓ FAQs

**Q: Can I use the mobile app without internet?**
A: Yes! The app works completely offline and syncs when connected.

**Q: How often does the dashboard refresh?**
A: Automatically every 30 seconds, or manually with refresh.

**Q: Can I edit submitted activities?**
A: Operators cannot. Supervisors can make corrections with logged reasons.

**Q: What happens if I lose network during submission?**
A: Activity is saved locally and syncs when network returns.

**Q: How do I add a new product?**
A: Go to Products screen, click +, enter details, submit.

**Q: Can I generate reports for custom date ranges?**
A: Currently single date. Custom ranges coming soon.

**Q: What is the difference between Submitted and Synced status?**
A: Submitted = saved locally, Synced = uploaded to server.

**Q: How do I handle off-spec materials?**
A: Toggle "Off-Spec Material" in activity form and enter quantity.

**Q: Can multiple operators work on same bay?**
A: Yes, system tracks all activities with operator names.

**Q: How do I export data?**
A: Use "Export CSV" button in Reports screen.

---

## 📞 Support

For technical support or questions:
- Contact your system administrator
- Email: support@coromandel-kkd.com (example)
- Phone: +91-XXX-XXXX-XXX

---

## 🎯 Key Metrics to Monitor

### For Operators
- Activities submitted today
- Sync status (all green?)
- Time per activity

### For Supervisors
- Pending approvals count
- Exceptions count
- Activities per operator

### For Managers
- Total bagging MT (24h)
- Stock levels (BP1, BP2)
- Shift performance
- Dispatch efficiency

---

## ✅ Quick Reference Card

### Operators
```
1. Select activity type
2. Fill all required fields
3. START tracking
4. END tracking
5. Submit
6. Check sync status
```

### Supervisors
```
1. Monitor dashboard
2. Review activities
3. Approve/Correct
4. Handle exceptions
5. Generate reports
```

### Managers
```
1. View live metrics
2. Analyze trends
3. Generate reports
4. Export data
5. Strategic decisions
```

---

**Document Version**: 1.0.0
**Last Updated**: December 2025
**System**: Coromandel International KKD Plant Digital Logistics

---

© 2025 Coromandel International - KKD Plant
