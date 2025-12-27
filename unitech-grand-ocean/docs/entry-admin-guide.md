# Unitech Grand Ocean — Entry & Admin Guide

## Overview
This guide helps new team members (“Entry”) and administrators (“Admin”) use and manage the Unitech Grand Ocean site. It covers key pages, how to manage suites/units, and how data flows through the system.

---

## Entry Guide
- Access the site:
  - Development: `http://localhost:3000/`
  - Production: use your deployed URL
- Explore key pages:
  - `Home` introduces the project with a rotating hero banner and CTAs
  - `Suites` to browse and view suite details
  - `About`, `Location`, `Investment` for project information
  - `Downloads` to get the brochure and materials
  - `Contact` form to submit leads
- Use CTAs on the hero banner:
  - Book a consultation, request price details, download the project brochure
- Submitting a lead:
  - The `Contact` form saves submissions to the database via `POST /api/leads`
  - Required fields: name, mobile. Optional: email, city, message

---

## Admin Guide

### Units Management
- Access admin dashboard: `http://localhost:3000/admin/units`
- Create a unit:
  - Required fields:
    - `unitCode` (e.g., A-101)
    - `floor` (number)
    - `totalAreaSqft` (number, declared area)
    - `sizeCategory` one of: Studio, 1BR, 2BR, 3BR
    - `quality` one of: Premium, Regular
    - `viewType` one of: Sea View, Hill View, Other
    - `ownershipAllowed` one of: Full, TimeShare, Both
    - `status` one of: Available, Hold, Booked, Sold
  - Click `Create` to save
- Filter units:
  - Set any combination of filters and click `Apply Filters`
- Inline editing:
  - Floor, area, category, quality, view, ownership update immediately on change/blur
- Status updates:
  - Change `status` from the table dropdown to reflect availability
- Quick links:
  - `User View` opens the public suite page for the unit
  - `Manage` opens the unit’s component breakdown editor

### Unit Component Breakdown
- Access detail: `http://localhost:3000/admin/units/{id}`
- Add components:
  - Provide `componentName` (e.g., Bedroom) and `areaSqft` (number > 0)
  - Click `Add` to save
- Edit components:
  - Update name or area; changes save on blur
- Delete components:
  - Use `Delete` to remove a row
- Totals and warnings:
  - The page shows `Total declared area` and `Total component area`
  - A warning appears if component totals exceed the unit’s declared area
- Visual share:
  - Each component shows a bar indicating percentage of the unit’s total declared area

### Leads
- The contact form posts to `POST /api/leads` and stores submissions
- Admin UI for viewing leads might not be present; check your database’s `Lead` collection

---

## Data & API Reference

### Unit Fields
- `_id` (auto)
- `unitCode`: string
- `floor`: number
- `totalAreaSqft`: number
- `sizeCategory`: enum [Studio, 1BR, 2BR, 3BR]
- `quality`: enum [Premium, Regular]
- `viewType`: enum [Sea View, Hill View, Other]
- `ownershipAllowed`: enum [Full, TimeShare, Both]
- `status`: enum [Available, Hold, Booked, Sold]
- `totalComponentArea`: number (auto-calculated)

### Component Fields
- `_id` (auto)
- `unitId`: reference to Unit
- `componentName`: string (unique per unit)
- `areaSqft`: number (> 0)
- `remarks`: optional

### HTTP Endpoints
- `GET /api/units?floor=&viewType=&sizeCategory=&quality=&status=`
  - Returns filtered unit list
- `POST /api/units`
  - Creates a unit (JSON body as fields above)
- `GET /api/units/{id}`
  - Returns a unit by id
- `PUT /api/units/{id}` / `PATCH /api/units/{id}`
  - Updates a unit
- `DELETE /api/units/{id}`
  - Deletes a unit and its components
- `GET /api/units/{id}/components`
  - Lists components and totals; includes `warn` when exceeding declared area
- `POST /api/units/{id}/components`
  - Adds a component (validates name and area > 0)
- `PUT /api/components/{componentId}`
  - Updates a component and recalculates totals
- `DELETE /api/components/{componentId}`
  - Deletes a component and recalculates totals
- `POST /api/leads`
  - Creates a lead (requires `name`, `mobile`)

---

## Operations & Best Practices
- Keep `totalAreaSqft` accurate; component totals should not exceed it
- Use consistent component names for clarity (e.g., Bedroom, Living, Balcony)
- Status lifecycle:
  - `Available` → `Hold` (temporary) → `Booked` → `Sold`
- Backups:
  - Schedule regular backups of the database
  - Verify restore procedures
- Access control:
  - Protect `/admin/*` routes with authentication (middleware or an auth provider)
  - Restrict admin access to authorized staff only
- Change management:
  - Prefer making changes in staging before production
  - Communicate unit status changes to sales/marketing teams

---

## Troubleshooting
- Filters do not update:
  - Confirm you clicked `Apply Filters`
  - Reload the page to fetch latest data
- Component warning:
  - Reduce component areas or update declared `totalAreaSqft`
- Lead submission fails:
  - Ensure `name` and `mobile` are present
  - Check database connectivity and server logs
- Admin access:
  - If `/admin/units` is accessible publicly, implement auth and route protection

---

## Glossary
- `Unit / Suite`: A sellable/ownable accommodation
- `Component`: A named area within a unit (Bedroom, Living, etc.)
- `Declared area`: The official area used for allocation and sales
- `Component total`: Sum of component areas; used to validate declared area
