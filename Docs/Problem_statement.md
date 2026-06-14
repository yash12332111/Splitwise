Build a production-ready web application called SplitGlass.

TECH STACK

Frontend:

* React
* TypeScript
* Tailwind
* shadcn/ui
* Glassmorphism design system

Backend:

* Supabase

Authentication:

* Supabase Auth
* Username + Password login

Database:

* PostgreSQL via Supabase

Storage:

* Supabase Storage

REQUIREMENTS

1. Authentication

Signup fields:

* Full Name
* Username
* Password

Generate unique public user ID after signup.

Format:

SG-XXXXXX

Examples:

SG-7K29D1
SG-A92HKS

Store in profiles table.

Users can search and add friends using this ID.

No phone number required.

No email discovery required.

2. Dashboard

Show:

* Total Owed
* Total Owed To You
* Net Balance

Display recent activity feed.

3. Groups

Create Group

Fields:

* Group Name

Invite members using public user ID.

Example:

SG-7K29D1

4. Expenses

Create Expense

Fields:

* Title
* Amount
* Paid By
* Split Type

Split Types:

* Equal
* Percentage
* Custom

Support expense editing.

5. Receipt Upload

Allow:

* PNG
* JPG
* PDF

Upload to Supabase Storage.

Store receipt URL in expenses table.

Receipt upload should be optional.

6. Settlements

Allow users to mark debts as settled.

Update balances automatically.

7. Database Tables

profiles
groups
group_members
expenses
expense_splits
settlements

Generate complete SQL migrations.

8. Security

Implement Supabase Row Level Security.

Users can only access:

* Their profile
* Groups they belong to
* Expenses in groups they belong to
* Settlements in groups they belong to

9. UI

Design Style:

* Premium Glassmorphism
* Frosted cards
* Soft shadows
* Blur backgrounds
* Rounded corners
* Modern gradients

Requirements:

* Mobile responsive
* Desktop responsive
* Dark mode
* Light mode

10. Deliverables

Generate:

* Complete project structure
* React pages
* Components
* Database schema
* SQL migrations
* Supabase client
* Authentication flow
* Group management flow
* Expense management flow
* Receipt upload flow
* Settlement flow

The application should be deployable without additional architecture changes.
