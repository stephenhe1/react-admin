# UI Coverage (Progress: 0/27)
Legend: [ ] not yet tested  -  [x] test written and passing  -  [~] intentionally skipped (reason)

## Authentication
- [ ] /login - Login page renders email+password form, shows "Sign in" button
- [ ] /login - Successful login redirects to dashboard
- [ ] /login - "Forgot your password?" link present
- [ ] /sign-up - Signup page renders first/last/email/password fields + Create account button

## Dashboard
- [ ] / - Dashboard loads after auth bypass, shows navigation header
- [ ] / - Welcome widget visible on dashboard
- [ ] / - Hot Contacts widget visible on dashboard
- [ ] / - Tasks list visible on dashboard
- [ ] / - Activity log visible on dashboard
- [ ] / - Navigation tabs (Dashboard/Contacts/Companies/Deals) work

## Contacts
- [ ] /contacts - Contact list page loads with data
- [ ] /contacts - List has Create, Export buttons
- [ ] /contacts - Can filter contacts using search/filter UI
- [ ] /contacts/create - Create contact form renders all field sections (Identity, Position, Personal info, Misc)
- [ ] /contacts/create - Can create a contact and get redirected to show
- [ ] /contacts/:id/show - Contact show page displays contact details
- [ ] /contacts/:id - Contact edit page renders form and can be saved

## Companies
- [ ] /companies - Company list page loads with grid of companies
- [ ] /companies - List has Create, Export buttons
- [ ] /companies/create - Create company form renders (Name, Contact, Context, Address, Account manager)
- [ ] /companies/create - Can create a company and get redirected to show
- [ ] /companies/:id/show - Company show page displays company details

## Deals
- [ ] /deals - Deals kanban board loads with stage columns
- [ ] /deals - List has Create, Filter, Export buttons
- [ ] /deals - Can open "New Deal" modal and form renders
- [ ] /deals - Can open a deal card to view deal details (show modal)

## Sales (admin only)
- [ ] /sales - Sales list page loads with team members table
- [ ] /sales/create - Create sales person form renders (first/last/email/admin/disabled)

## Settings
- [ ] /settings - Settings page loads with user info (name, email)
- [ ] /settings - Edit toggle shows/hides edit form fields
