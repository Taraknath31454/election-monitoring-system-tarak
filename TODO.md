# Role Normalization Fix - TODO

## Plan
1. Add `normalizeRole(role)` helper to `src/constants/roleTypes.js`
2. Re-export `normalizeRole` from `src/constants/index.js`
3. Update `src/services/authService.js` to store exact backend role, use normalizeRole for checks
4. Update `src/hooks/useAuth.js` to use `normalizeRole()` instead of inline `.toLowerCase()`
5. Update `src/routes/ProtectedRoute.jsx` to import `normalizeRole` from constants
6. Update `src/components/Navbar.jsx` to use `normalizeRole(user.role)` for lookups and routing
7. Update `src/layouts/DashboardLayout.jsx` to use `normalizeRole(role)` for lookups
8. Update `src/pages/AccessDenied.jsx` to use `normalizeRole(user.role)` for lookups and routing
9. Update `src/pages/Home.jsx` to use `normalizeRole(user.role)` instead of inline `.toLowerCase()`

## Progress
- [ ] Step 1: Add normalizeRole to roleTypes.js
- [ ] Step 2: Re-export from index.js
- [ ] Step 3: Update authService.js
- [ ] Step 4: Update useAuth.js
- [ ] Step 5: Update ProtectedRoute.jsx
- [ ] Step 6: Update Navbar.jsx
- [ ] Step 7: Update DashboardLayout.jsx
- [ ] Step 8: Update AccessDenied.jsx
- [ ] Step 9: Update Home.jsx

