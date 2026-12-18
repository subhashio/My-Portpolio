---
title: "Building a Multi-Tenant HRM SaaS with NestJS, Prisma and PostgreSQL"
description: How I built a multi-tenant HRM SaaS with NestJS and Prisma: tenant isolation, role-based access, attendance rules and Nepal payroll with TDS.
date: 2026-10-22
tags: NestJS, Multi-tenant, Prisma, PostgreSQL, SaaS
---

For my final-year project I built an [HRM system](https://hrm.subhashadhikari.dev) as a **multi-tenant SaaS**: many companies share one application, and each one sees only its own employees, attendance, leave, payroll and projects. It's built with **NestJS 11, Prisma and PostgreSQL** on the backend and **Next.js** on the frontend, and the [code is on GitHub](https://github.com/subhashio/hrm-fyp).

This post covers the decisions that shaped it: how tenants are separated, how access works, and two of the most interesting modules, attendance and payroll.

## Choosing a multi-tenancy model

There are three common ways to separate tenants in PostgreSQL:

1. **Database per tenant:** strongest isolation, but every new customer means a new database to create, migrate and back up.
2. **Schema per tenant:** one database, a separate schema each. Still means running migrations once per tenant.
3. **Shared schema:** every table has a tenant column, and every query filters on it.

I chose the **shared schema**. Each company is a tenant, and every business table carries a `companyId`. One migration updates everyone, adding a company is just inserting a row, and reporting across tenants for the platform admin is a normal query. The cost is that isolation depends on the application never forgetting that filter, which I come back to at the end.

## Making the schema tenant-aware

A shared schema still needs the database to understand tenants. Two Prisma features do most of the work.

**Uniqueness per tenant.** Two companies can both have an employee `EMP01` or a department called "Engineering", so uniqueness is scoped to the company:

```prisma
@@unique([companyId, employeeCode])
@@unique([companyId, name])
@@unique([companyId, periodYear, periodMonth])
```

**Indexes that start with the tenant.** Almost every query filters by company first, so composite indexes lead with it, for example `@@index([companyId, status])` and `@@index([companyId, employeeId, date])`. Postgres can then jump straight to one company's rows instead of scanning everyone's.

## Identifying the tenant on every request

The tenant comes from the logged-in user. Each user belongs to a company, except the platform's super admin, whose `companyId` is null.

Login issues a JWT access token and a refresh token, both in **HttpOnly cookies**, so JavaScript in the browser can never read them. Refresh tokens are stored hashed with bcrypt, and logout revokes them.

The detail I like most: I don't trust the token's claims on each request. The JWT strategy reloads the user from the database and checks the **company's status** too:

```ts
async validate(payload: any) {
  const user = await this.authService.getUserById(payload.sub);
  if (!user || !user.isActive) {
    throw new UnauthorizedException('User not found or inactive');
  }
  if (user.companyId && user.company) {
    if (user.company.status === 'suspended') {
      throw new UnauthorizedException('Your company account has been suspended. Please contact support.');
    }
  }
  return { id: user.id, email: user.email, role: user.role, companyId: user.companyId };
}
```

So when the platform suspends a company (say, for an unpaid subscription), every one of its users is locked out on their very next request, without waiting for tokens to expire.

## Enforcing isolation in the services

Every service takes the `companyId` from the authenticated user, never from the request body. List queries always include it in the `where` clause. Lookups by id fetch the record and then verify ownership:

```ts
// Verify employee belongs to company
if (employee.companyId !== companyId) {
  throw new ForbiddenException('You can only access employees from your own company');
}
```

IDs sent in a request are checked the same way. When HR creates an employee in a department, the code confirms that department belongs to the same company, so nobody can attach their employee to another company's department by guessing an ID.

## Roles

There are five roles: `super_admin` (runs the platform), `company_admin`, `hr_manager`, `manager` and `employee`. A small `@Roles()` decorator and guard protect each controller, and admin and employee features live in separate controllers (for example `project-admin` and `project-employee`), which keeps each API surface easy to reason about. Each role also gets its own dashboard in the Next.js frontend.

## Subscription plans per tenant

Because it's a SaaS, each company is on a plan. Plans set a maximum number of employees and a list of enabled features, and the services enforce them. Creating an employee checks the limit first:

```ts
const employeeLimit = company.maxEmployees ?? company.subscriptionPlan?.maxEmployees ?? null;
if (employeeLimit) {
  const currentActiveEmployeeCount = await this.prisma.employee.count({
    where: { companyId, status: 'active' },
  });
  if (currentActiveEmployeeCount >= employeeLimit) {
    throw new BadRequestException(...)
```

Payroll is a plan feature in the same way: if a company's plan doesn't include it, the payroll endpoints refuse.

## Attendance rules

Attendance stores one summary row per employee per day plus a raw log of every check-in and check-out. The rules are applied when the day is computed:

- Checking in more than **30 minutes** after shift start counts as **late**.
- Working less than **4 hours** counts as a **half day**.
- Overtime is anything beyond the planned shift, and **overnight shifts** that end after midnight are supported.
- A cron job at 23:30 Kathmandu time marks everyone who didn't check in as **absent**. Saturday is the weekend, as in Nepal.

Each company can also restrict where people check in from: an **IP allow-list** (with CIDR ranges like `192.168.1.0/24`) and an optional **geofence** that compares the phone's location with the office location, 150 metres by default.

Approving a leave request fills in the matching days as "on leave", and a regularisation flow lets employees fix a forgotten check-in with HR approval.

## Payroll with Nepal's TDS rules

Payroll was the most interesting module, because Nepal's income tax is progressive and the fiscal year runs from July to June. Each month the system:

1. Projects the employee's **annual income** from their salary history.
2. Subtracts the employee's **SSF contribution** (11% of basic salary by default; each company can change the rates).
3. Calculates the year's tax using the **tax slabs** for single or married employees.
4. Divides the **tax still owed** by the months left in the fiscal year.

```ts
const uncappedMonthlyTds = this.roundCurrency(
  remainingPeriods > 0
    ? Math.round(Math.max(0, annualTaxLiability - taxPaidToDate) / remainingPeriods)
    : 0,
);
```

Because each month recalculates against the tax **already paid**, a mid-year raise corrects itself: the extra tax spreads over the remaining months instead of landing as a surprise at year end.

Payroll runs through three states, **draft → processed → finalised**. Every payslip stores a full snapshot of its calculation, including the tax breakdown, so it never changes if rates are updated later. Finalised months are locked.

## Projects and a Kanban board

Admins and HR create projects, add members and assign tasks with priorities and due dates. Employees see only the projects they belong to and can move their own tasks across a four-column **Kanban board** (to do, in progress, review, done) built with native HTML drag and drop. Completed or archived projects become read-only.

## What I'd do differently

1. **Centralise tenant isolation.** Right now every service has to remember its `companyId` check, and one missed check would leak data between companies. I'd move it into the data layer, using either a Prisma client extension that adds the company filter to every query, or PostgreSQL **row-level security**, so the database itself refuses cross-tenant reads.
2. **Don't trust client-supplied location for attendance.** The IP check reads the `X-Forwarded-For` header and the geofence uses coordinates sent by the phone, and both can be faked. A trusted proxy setting and server-side checks would make them meaningful.
3. **Connect payroll to attendance.** Payslips don't yet reduce pay for unpaid leave or absences; the helper exists but isn't wired in.
4. **Write tests.** Multi-tenant rules and tax maths are exactly the kind of logic that needs automated tests, and this project has almost none.

## Takeaways

- A shared schema with a tenant column is the simplest multi-tenancy model to run. Back it with tenant-scoped unique constraints and indexes that start with the tenant ID.
- Take the tenant from the authenticated user, never from the request, and re-check user and company status on each request.
- Store calculation snapshots for anything financial, so history never changes under you.
- If isolation lives in every service, eventually one will forget. Push it down into the database layer.

You can try the [live demo](https://hrm.subhashadhikari.dev) or read the [source on GitHub](https://github.com/subhashio/hrm-fyp).
