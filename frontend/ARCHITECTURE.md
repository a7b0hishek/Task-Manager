# Production-Ready Frontend Architecture

## Final Folder Structure

```
frontend/src/
├── assets/                      # Images, static files
├── components/
│   ├── layout/
│   │   ├── ProtectedRoute.jsx  # Route guard for authenticated pages
│   │   └── ...
│   ├── ui/                      # Reusable UI components (Button, Card, Modal)
│   │   └── ...
│   └── common/
│       ├── RoleGuard.jsx        # RBAC component
│       └── ...
├── pages/
│   ├── auth/
│   │   ├── Login.jsx            # Login page
│   │   └── Register.jsx         # Register page
│   ├── dashboard/
│   │   └── Dashboard.jsx        # Protected dashboard
│   ├── project/
│   │   └── ...
│   └── ...
├── services/
│   ├── api.js                   # Axios instance with interceptors
│   ├── auth.service.js          # Auth API calls
│   ├── project.service.js       # Project API calls
│   └── task.service.js          # Task API calls
├── store/
│   └── auth.store.js            # Zustand auth store
├── hooks/
│   ├── useAuth.js               # Auth state hook
│   ├── useRole.js               # Role checking hook
│   └── ...
├── utils/
│   ├── constants.js             # Roles, endpoints, storage keys
│   ├── errors.js                # Error utilities
│   └── ...
├── App.jsx                       # Router + Routes
├── main.jsx                      # Entry point with BrowserRouter
└── index.css                     # Tailwind + custom styles
```

---

## Core Implementation Details

### 1. Axios Setup (services/api.js)
```javascript
// Centralized API instance with:
// - Base URL from VITE_API_URL env var
// - Request interceptor: Attaches Bearer token
// - Response interceptor: Handles 401 errors, clears auth
```

### 2. Auth Store (store/auth.store.js)
```javascript
// Zustand store with:
// - user: Stores user object
// - token: Stores JWT token
// - setAuth(user, token): Sets auth state + localStorage
// - clearAuth(): Clears auth state + localStorage
```

### 3. Custom Hooks

**useAuth.js**
```javascript
const { user, token, isAuthenticated, setAuth, clearAuth, logout } = useAuth();
```

**useRole.js**
```javascript
const {
  userRole,
  isAdmin,
  isMember,
  isViewer,
  hasRole,
  hasAnyRole,
  canEdit,
  canDelete,
  canCreate,
} = useRole();
```

### 4. Route Protection

**ProtectedRoute.jsx**
```jsx
<Route
  path="/dashboard"
  element={<ProtectedRoute element={<Dashboard />} />}
/>
```
Redirects to /login if not authenticated.

**RoleGuard.jsx**
```jsx
<RoleGuard role="admin" fallback={<div>Not authorized</div>}>
  <AdminPanel />
</RoleGuard>
```

### 5. Services Layer

All services are pure API functions with no state management:

```javascript
// Auth
loginAPI(email, password)
registerAPI(email, password, name)

// Projects
getProjects()
getProject(projectId)
createProject(data)
updateProject(projectId, data)
deleteProject(projectId)

// Tasks
getTasks(projectId)
getTask(taskId)
createTask(data)
updateTask(taskId, data)
deleteTask(taskId)
```

---

## Authentication Flow

```
1. User lands on /login
2. Enters credentials
3. Calls loginAPI(email, password)
4. Backend returns { user, token }
5. setAuth(user, token) stores in Zustand + localStorage
6. Redirects to /dashboard
7. ProtectedRoute checks token, allows access
8. Axios interceptor attaches token to all requests
9. If 401 response, clearAuth() and redirect to /login
```

---

## Usage Examples

### Using useAuth in Components
```jsx
import useAuth from '../hooks/useAuth';

export default function MyComponent() {
  const { user, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <div>Not logged in</div>;
  }

  return (
    <div>
      <h1>Hello, {user.name}</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Using useRole for RBAC
```jsx
import useRole from '../hooks/useRole';

export default function AdminPanel() {
  const { isAdmin, canDelete } = useRole();

  if (!isAdmin) {
    return <div>Admin access only</div>;
  }

  return (
    <div>
      {canDelete && <button>Delete</button>}
    </div>
  );
}
```

### API Calls with Error Handling
```jsx
import { useEffect, useState } from 'react';
import { getProjects } from '../services/project.service';
import { getErrorMessage } from '../utils/errors';

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const { data } = await getProjects();
        setProjects(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <ul>
      {projects.map(p => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
```

### Using RoleGuard
```jsx
import RoleGuard from '../components/common/RoleGuard';
import { ROLES } from '../utils/constants';

export default function Dashboard() {
  return (
    <div>
      <RoleGuard
        role={[ROLES.ADMIN, ROLES.MEMBER]}
        fallback={<div>Viewer access only</div>}
      >
        <button>Create Project</button>
      </RoleGuard>
    </div>
  );
}
```

---

## Environment Variables

Create `.env` file in frontend root:
```
VITE_API_URL=http://localhost:3000/api
```

---

## Key Features

✅ **Clean Separation of Concerns**
- Services: Pure API calls
- Stores: State management only
- Hooks: Bridge between stores and components
- Components: UI rendering only

✅ **Role-Based Access Control**
- Admin, Member, Viewer roles
- Component-level role checking
- RBAC utilities: hasRole, canEdit, canDelete, canCreate

✅ **Error Handling**
- Global error handler in axios
- Centralized error utilities
- 401 auto-redirect to login
- User-friendly error messages

✅ **Code Quality**
- Functional components + hooks only
- JSDoc comments for TypeScript-ready code
- Reusable, DRY components
- No prop drilling (Zustand for state)
- Minimal but clean UI

✅ **Scalability**
- Easy to add new services
- Easy to add new stores
- Easy to add new pages
- No architectural debt

---

## Testing Flow

1. **Login Flow**
   - Navigate to `/login`
   - Enter credentials
   - Submit form
   - Verify redirect to `/dashboard`
   - Check localStorage for token

2. **Protected Routes**
   - Remove token from localStorage
   - Try to access `/dashboard`
   - Verify redirect to `/login`

3. **RBAC**
   - Login as admin
   - Verify admin UI visible
   - Login as member
   - Verify member UI visible
   - Login as viewer
   - Verify viewer UI hidden

4. **API Calls**
   - Open Network tab
   - Verify Authorization header: `Bearer <token>`
   - Check 401 handling (logout on 401)

---

## Next Steps

1. ✅ Core architecture complete
2. 🔄 Add UI components (Button, Card, Modal, Badge)
3. 🔄 Add more pages (ProjectDetail, NotFound, etc.)
4. 🔄 Add extra stores (projectStore, uiStore)
5. 🔄 Add formatters and utilities
6. 🔄 Add error boundaries
7. 🔄 Add loading spinners
8. 🔄 Connect to backend and test

---

## File References

**Core Files:**
- `src/services/api.js` - Axios configuration
- `src/store/auth.store.js` - Auth state
- `src/hooks/useAuth.js` - Auth hook
- `src/hooks/useRole.js` - Role hook
- `src/components/layout/ProtectedRoute.jsx` - Route guard
- `src/components/common/RoleGuard.jsx` - RBAC guard
- `src/App.jsx` - Router setup
- `src/main.jsx` - Entry point

**Services:**
- `src/services/auth.service.js` - Auth API
- `src/services/project.service.js` - Project API
- `src/services/task.service.js` - Task API

**Utilities:**
- `src/utils/constants.js` - Roles, endpoints
- `src/utils/errors.js` - Error utilities

---

## Architecture Principles

1. **Separation of Concerns** - Each layer has a single responsibility
2. **DRY (Don't Repeat Yourself)** - Reusable hooks and components
3. **SOLID Principles** - Single Responsibility, Open/Closed, Liskov Substitution
4. **Scalability** - Easy to extend without breaking existing code
5. **Type Safety** - JSDoc comments prepared for TypeScript migration
6. **Error Handling** - Centralized, user-friendly error management
7. **Security** - JWT tokens, role-based access, protected routes

