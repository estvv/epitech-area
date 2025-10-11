# Use Cases
<br/>

## User Registration

**Actor:** New User

**Goal:** Create a new account to access the system.

**Preconditions:**
- User has valid registration details (name, email, password).

**Trigger:**
- User submits the registration form on the `/auth/register` endpoint.

**Main Flow:**
- User provides name, email, and password.
- System validates input for completeness and format.
- System checks for existing user with the same email.
- System hashes the password.
- System creates a new user record with email unconfirmed.
- System generates an email confirmation token and expiry.
- System sends a confirmation email with the token link.
- System returns a success message indicating registration and instructing email confirmation.

**Alternative Flows:**
- Missing or invalid inputs:
  - System returns an error message specifying required fields.
- Email already registered:
  - System returns an error stating the user exists.
- Email sending fails:
  - System returns an error indicating email failure; user may retry.

**Postconditions:**
- User account created but inactive until email confirmation.
- Confirmation email is sent to the user's email address.

<br/>

---

## User Login

**Actor:** Registered User

**Goal:** Gain access to the system.

**Preconditions:**
- User has an account with confirmed email.
- User knows their email and password.

**Trigger:**
- User submits login credentials to the `/auth/login` endpoint.

**Main Flow:**
- User submits email and password.
- System checks if email exists and password is set.
- System verifies that email is confirmed.
- System validates the password against stored hash.
- System issues an authentication token or session cookie.
- System responds with login success and user info/token.

**Alternative Flows:**
- Missing credentials:
  - System returns an error specifying required fields.
- Email does not exist or password is missing:
  - System returns invalid login error.
- Email not confirmed:
  - System informs user to confirm their email first.
- Password mismatch:
  - System returns invalid credentials error.

**Postconditions:**
- User is authenticated and can access authorized resources.
- User receives an authentication token/session to maintain state.

<br/>

---
## Confirm Email Address

**Actor:** Registered User

**Goal:** Activate account access by confirming the email address.

**Preconditions:**
- User has registered an account.
- User has received a confirmation email containing a token link.

**Trigger:**
- User clicks the confirmation link in the email.

**Main Flow:**
- After clicking the link, User is redirected to the `/auth/confirm_email` endpoint with the token.
- System verifies the token validity and expiry.
- System sets the user's email as confirmed.
- System returns a success message or status.

**Alternative Flows:**
- Token is invalid:
  - System informs the user that the token is not valid.
  - System suggests requesting a new confirmation email.
- Token is expired:
  - System informs the user that the token has expired.
  - User can use the `/auth/resend_confirmation_email` endpoint to request a new one.

**Postconditions:**
- If successful, user’s email is confirmed and full account access is enabled.
- If failure, the user is prompted to resolve the issue (e.g., request new confirmation).



<br/>

---
## Resend Confirmation Email



**Actor:** Registered User

**Goal:** Receive a new confirmation email to activate their account.

**Preconditions:**
- User has registered an account but has not confirmed their email.
- Original confirmation link is lost or expired.

**Trigger:**
- User requests a new confirmation email via the `/auth/resend_confirmation_email` endpoint.

**Main Flow:**
- System checks if the email is registered and not yet confirmed.
- System generates a new confirmation token and updates the user's record.
- System sends a new confirmation email with a fresh link to the user's email address.
- System returns a success message.

**Alternative Flows:**
- Email address is not found:
  - System returns an error message indicating no account exists for that email.
- Email is already confirmed:
  - System informs the user their account is already activated.
- Email sending fails (e.g., server or provider issue):
  - System returns an error message and instructs the user to try again later.

**Postconditions:**
- User receives a new confirmation email (if all conditions met).
- User can now use the new link to successfully confirm their account.

<br/>

---

## OAuth Login/Register

**Actor:** User (via OAuth provider)

**Goal:** Authenticate and/or register user using an OAuth provider (Google, GitHub, etc.)

**Preconditions:**
- User has an active account with the OAuth provider.
- User accesses the app's OAuth login endpoint to start authentication.

**Trigger:**
- User initiates login by choosing an OAuth provider on the app.

**Main Flow:**
- User clicks OAuth login with chosen provider.
- System redirects user to OAuth provider for authentication.
- User consents and provider returns an authentication token to the system.
- System verifies the token and retrieves user info from the OAuth provider.
- System checks if user already exists in the database:
  - If yes: user is logged in (session or token is created).
  - If no: system creates a new user record with OAuth info (register).
- System returns login success and user access credentials.

**Alternative Flows:**
- OAuth provider authentication fails or is denied by user:
  - System returns an authentication failure message.
- User exists but OAuth provider data is incomplete:
  - System may prompt for additional required info.
- System encounters errors communicating with OAuth provider:
  - System returns an error message with retry advice.

**Postconditions:**
- User is authenticated and authorized to use the app.
- New users are registered automatically via OAuth provider info.
