# Quick Start Guide

## Installation & Setup (5 min)

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
Create `.env` file in frontend root:
```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Start Development Server
```bash
npm run dev
```

Visit: http://localhost:5173

---

## Folder Structure at a Glance

```
src/
├── services/        → API calls (auth, projects, tasks)
├── store/          → State management (Zustand)
├── hooks/          → Custom hooks (useAuth, useRole)
├── components/     → React components (route guards, RBAC)
├── pages/          → Page components (auth, dashboard)
├── utils/          → Utilities (constants, error handling)
├── App.jsx         → Router setup
└── main.jsx        → Entry point
```

---

## Common Tasks

### Add a New API Service
```javascript
// src/services/notification.service.js
import axios from './api';

export const getNotifications = () =>
  axios.get('/notifications');
```

### Add a New Page
```jsx
// src/pages/notifications/Notifications.jsx
import { useEffect, useState } from 'react';
import { getNotifications } from '../../services/notification.service';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    getNotifications().then(({ data }) => setNotifications(data));
  }, []);

  return <div>{/* Your UI */}</div>;
}

// Add route in App.jsx
<Route path="/notifications" element={<ProtectedRoute element={<Notifications />} />} />
```

### Add Role-Based Feature
```jsx
// In any component
import { RoleGuard } from '../components/common';
import { ROLES } from '../utils/constants';

<RoleGuard role={ROLES.ADMIN}>
  <button>Admin Action</button>
</RoleGuard>
```

### Check Authentication in Component
```javascript
import { useAuth } from '../hooks';

const { user, isAuthenticated, logout } = useAuth();
```

---

## API Integration

### Automatic Token Injection
All requests automatically include:
```
Authorization: Bearer <token>
```

### Handling Errors
```javascript
try {
  const { data } = await projectService.getProjects();
} catch (error) {
  const message = getErrorMessage(error);
  const status = getErrorStatus(error);
  
  if (isAuthError(error)) {
    // Handle 401 (already handled by interceptor)
  }
}
```

---

## Testing Checklist

**Before deploying:**
- [ ] Login flow works
- [ ] Protected routes redirect without token
- [ ] Token persists in localStorage
- [ ] Logout clears token
- [ ] RBAC shows correct UI for each role
- [ ] API calls include Bearer token
- [ ] 401 errors redirect to login

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Token not persisting | Check localStorage after login: `localStorage.getItem('token')` |
| "Cannot find module" | Verify import path matches file location |
| Auth not working | Ensure BrowserRouter wraps App in main.jsx |
| API calls fail | Check VITE_API_URL in .env matches backend URL |
| RBAC not working | Verify backend returns `role` in user object |

---

## Useful Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint (if configured)
npm run lint
```

---

## File Locations (Quick Reference)

| What | Where |
|------|-------|
| Auth logic | `src/hooks/useAuth.js` |
| Role checking | `src/hooks/useRole.js` |
| Route protection | `src/components/layout/ProtectedRoute.jsx` |
| RBAC guard | `src/components/common/RoleGuard.jsx` |
| Login page | `src/pages/auth/Login.jsx` |
| Auth API | `src/services/auth.service.js` |
| Roles constant | `src/utils/constants.js` |
| Error handling | `src/utils/errors.js` |

---

## Need Help?

1. Check `ARCHITECTURE.md` for detailed explanations
2. Review `IMPLEMENTATION_SUMMARY.md` for complete examples
3. Look at existing components for patterns
4. Check browser console for error messages
5. Verify .env variables are set correctly

---

**Happy coding! 🚀**
