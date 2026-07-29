IMPORTANT

Never use memory from previous repositories.

Ignore all previous authentication audits.

Rescan the current workspace from scratch.

Do not reference code that is not present in the current repository.


PROJECT CONTEXT (PIN THIS FOR THE ENTIRE SESSION)

Repository

https://github.com/efigma54-dev/rpm-platform

This is the ONLY repository you should use.

Never reference, inspect, modify, or generate code for:

- D:\rpm-platform from previous sessions unless it is the current workspace
- nyaya-platform
- any previous medical dashboard project
- any unrelated repository

Always verify that the currently opened VS Code workspace is cloned from:

https://github.com/efigma54-dev/rpm-platform

If it is not, stop and notify me before making changes.

==================================================

WORKSPACE VERIFICATION

Before writing or editing any code:

1. Confirm the Git remote.
2. Confirm the current branch.
3. Confirm the workspace root.
4. Identify:
   - Frontend framework
   - Backend framework
   - Package manager
   - Authentication provider
   - State management
   - Routing library

Do not assume anything from previous conversations.

==================================================

GIT RULES

Always treat GitHub as the source of truth.

Repository:

https://github.com/efigma54-dev/rpm-platform

Work only on the current branch unless instructed otherwise.

After every completed feature:

- Build successfully
- Pass lint
- Pass typecheck
- Pass tests
- Remove dead code
- Check imports
- Create a clean git diff

Never introduce breaking changes.

==================================================

AUTHENTICATION AUDIT

Perform a complete audit of authentication.

Search for:

- AuthProvider
- AuthContext
- useAuth
- ProtectedRoute
- RoleGuard
- Login
- Signup
- ForgotPassword
- ResetPassword
- Session
- JWT
- Refresh Token
- Supabase
- Middleware
- Route Guards
- Zustand / Redux / Context

Locate duplicate authentication logic.

Consolidate into a single authentication flow.

Fix:

- Login
- Logout
- Signup
- Session persistence
- Token refresh
- Protected routes
- Role permissions
- Unauthorized redirects

==================================================

DEMO USERS

Doctor
doctor@medipulse.dev
demo1234

Nurse
nurse@medipulse.dev
demo1234

Patient
patient@medipulse.dev
demo1234

Admin
admin@medipulse.dev
demo1234

Verify every demo account works.

==================================================

ERROR HANDLING

Map errors correctly.

401

Incorrect email or password.

403

Access denied.

404

Resource not found.

500

Server error. Try again later.

Network failure

Backend unavailable.

Never expose raw API errors.

==================================================

LOGIN EXPERIENCE

Improve:

- Floating labels
- Loading spinner
- Disabled submit during request
- Prevent double submit
- Keyboard navigation
- Password visibility toggle
- Remember Me
- Validation
- Success animation
- Error animation
- Accessibility

==================================================

SIGNUP

If public signup is disabled:

Replace the current "Sign up" behavior with:

"Registration is available only through hospital administrators."

Do not leave a broken or disabled link without explanation.

If signup should exist:

Implement:

- Registration
- Email verification
- Password strength meter
- Confirm password
- Duplicate email detection
- Terms acceptance

==================================================

POST LOGIN

After successful login:

- Restore previous session
- Show welcome animation
- Load dashboard progressively
- Show skeleton loaders
- Avoid white flash
- Avoid redirect loops
- Avoid hydration issues
- Avoid infinite renders

==================================================

QUALITY

Before finishing:

✓ npm install

✓ npm run lint

✓ npm run typecheck

✓ npm run test

✓ npm run build

Fix every issue before considering the task complete.

==================================================

OUTPUT

Do not only summarize findings.

Modify the actual project files.

At completion provide:

- Root cause
- Files changed
- Why each change was made
- Possible regressions
- Tests performed
- Remaining recommendations

Always produce production-ready code.
