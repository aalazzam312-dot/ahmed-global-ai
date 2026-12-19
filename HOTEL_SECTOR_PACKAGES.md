# AHMAD GLOBAL AI — Hotel Sector Packages

**Decision date:** 2026-12-19  
**Status:** Approved hotel-sector product specification (scope/design), not a claim that every listed feature is implemented or live.

## Naming convention
- The standard package name is **[Sector] — الباقة العادية**.
- The comprehensive package name is **[Sector] — الباقة المميزة الشاملة**. Apply this naming consistently to every sector's comprehensive package across AHMAD GLOBAL AI.
- For hotels, use **باقة الفنادق العادية** ($400/month) and **باقة الفنادق المميزة الشاملة** ($700/month).

## Pricing and positioning

| Package | Price | Scope |
|---|---:|---|
| Hotel Basic — الباقة العادية | $400/month | 10 core hotel systems |
| Hotel Premium — الباقة المميزة الشاملة | $700/month | Comprehensive hotel operating suite: all 10 Basic systems plus the 80 advanced capabilities below (90 listed capabilities in total) |

These are **sector-specific hotel packages**. They do not replace or rename the platform's existing general subscription tiers in the database.

## Hotel Basic — الباقة العادية — $400/month (10 core systems)

1. Smart reception and guest inquiries.
2. Customer service, questions, and complaint intake.
3. Booking requests and reservation follow-up.
4. Room catalogue, rates, and availability display.
5. In-room guest requests and room service tracking.
6. Housekeeping and maintenance request coordination.
7. Guest profiles and interaction history.
8. Employee knowledge assistant and procedure lookup.
9. Request/task tracking through completion.
10. Basic daily operational reports.

## Hotel Premium — الباقة المميزة الشاملة — $700/month (comprehensive)

Includes all 10 Hotel Basic — الباقة العادية systems, plus the following 80 advanced capabilities.

### A. Hotel leadership and operations
11. AI hotel manager coordinating departments and specialist agents.
12. AI front-office manager.
13. AI reservations manager.
14. AI guest-relations manager.
15. AI operations/task manager.
16. Automated task assignment to the responsible department.
17. Department and employee performance monitoring.
18. Operational exception alerts and issue detection.

### B. Reservations and the guest journey
19. Check-in and check-out workflow management.
20. Reservation changes and stay extensions.
21. Cancellation workflow and refund-policy handling.
22. Waitlist management.
23. Group and corporate booking requests.
24. Hotel packages, promotions, and add-on offers.
25. External booking-channel coordination when integrated.
26. Guest journey coordination from booking through departure.

### C. Restaurants, food, and facilities
27. Restaurant and table management.
28. Menus, food orders, and order status.
29. Kitchen preparation and order coordination.
30. Café and beverage-service operations.
31. Meeting rooms, event halls, and event requests.
32. Pool, spa, gym, and leisure-facility requests.
33. Airport transfer and guest transportation coordination.
34. Laundry, ironing, and additional guest services.

### D. Human resources and workforce
35. Employee profiles and records.
36. Attendance and time tracking.
37. Shift and rota scheduling.
38. Leave and employee-request workflows.
39. Employee performance reviews.
40. Training and procedure tracking.
41. Workforce allocation and staffing coordination.
42. Payroll and employee dues reporting through approved integrations and permissions.

### E. Finance and accounting
43. Revenue tracking.
44. Expense tracking.
45. Invoice management.
46. Payment and outstanding-balance tracking.
47. Discounts, promotions, and approval controls.
48. Budget planning.
49. Profitability and cost reports.
50. Cash-flow reporting.

### F. Procurement, inventory, and suppliers
51. Warehouse and stock management.
52. Food, beverage, and hotel-supply inventory.
53. Supplier records and relationship management.
54. Purchase requests and purchase orders.
55. Supplier quotation comparison.
56. Expiry, consumption, and replenishment monitoring.
57. Waste and loss monitoring.
58. Low-stock and replenishment alerts.

### G. Marketing, sales, and partnerships
59. Marketing campaign management.
60. AI-assisted advertising and content creation.
61. Social media account coordination when connected.
62. Lead capture and follow-up.
63. Corporate account and contract management.
64. Travel-agent and tour-operator relationship management.
65. Loyalty and returning-guest programs.
66. Competitor, market, and rate analysis.

### H. Calls and communication
67. AI voice receptionist / call agent when telephony is connected.
68. Multilingual voice response.
69. Missed-call tracking and follow-up.
70. WhatsApp and social messaging channels when connected.
71. Conversation routing and human handoff.
72. Conversation/call history under configured privacy and retention rules.

### I. Quality, safety, and security
73. Room and service quality inspections.
74. Guest review and reputation monitoring.
75. Complaint resolution and compensation workflows.
76. Staff roles and access permissions.
77. Audit trail for operational activity and changes.
78. Incident and emergency workflow coordination.
79. Preventive maintenance schedules.
80. Security alerts and operational risk tracking.

### J. Analytics, multi-property management, and automation
81. Occupancy analytics.
82. Seasonal and demand forecasting.
83. Revenue and profitability analytics.
84. Cross-property and branch performance analysis.
85. Multi-hotel / multi-branch administration.
86. Executive and management reporting.
87. Specialist AI-agent orchestration center.
88. Automation of repeatable workflows.
89. Cross-department and cross-agent coordination.
90. Operational recommendations and continuous-improvement insights.

## Required product behavior

- Each hotel receives its own isolated workspace, hotel data, configuration, users, permissions, dashboard, AI manager, and specialist agents.
- Each capability must have a real workflow: inputs, records, permissions, execution/status, history, notifications, reporting, and human escalation where appropriate.
- The hotel manager coordinates specialist agents; agents must not silently perform high-impact actions outside configured permissions.
- Financial actions, refunds, cancellations with material impact, rate changes, payroll, emergency/security actions, and other sensitive operations require hotel-defined approvals.
- The platform must clearly label each feature as **Ready and tested**, **Integration required**, or **In development**. Do not advertise an external action as live before it is connected and tested.
- PMS/POS, channel managers, payment providers, telephony, WhatsApp, social networks, accounting, and other third-party systems require supported APIs, customer authorization, credentials, and end-to-end tests.
- Define enforceable usage limits before commercial activation: properties/branches, rooms, staff accounts, calls/minutes, messages, AI usage, storage, and external integration costs. Do not promise unlimited usage.
- The 90 numbered entries are product capabilities grouped into hotel systems; they are not a claim that 90 independently deployed software modules already exist.

## Implementation note

This file records the approved target specification only. No database entitlements, general subscription prices, customer-facing pricing UI, or production integrations are changed by this decision. Implement and test the hotel-sector catalogue separately before presenting these capabilities as available for purchase.
