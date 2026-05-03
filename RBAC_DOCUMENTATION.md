# 🔐 Project RBAC System Documentation

## Overview
Complete Role-Based Access Control (RBAC) system for projects with three roles:
- **Owner**: Full control (create, update, delete, manage members)
- **Member**: Can work on tasks (create tasks, update own tasks)
- **Viewer**: Read-only access (view projects and tasks)

---

## 📊 Role Permissions Matrix

| Action | Owner | Member | Viewer | Admin |
|--------|-------|--------|--------|-------|
| View Project | ✅ | ✅ | ✅ | ✅ |
| Update Project | ✅ | ❌ | ❌ | ✅ |
| Delete Project | ✅ | ❌ | ❌ | ✅ |
| Create Task | ✅ | ✅ | ❌ | ✅ |
| Update Task | ✅ | ✅* | ❌ | ✅ |
| Add Member | ✅ | ❌ | ❌ | ✅ |
| Update Member Role | ✅ | ❌ | ❌ | ✅ |
| Remove Member | ✅ | ❌ | ❌ | ✅ |

*Member can only update their own tasks

---

## 🔗 API Endpoints

### 1️⃣ CREATE PROJECT
```
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Mobile App Redesign",
  "description": "Redesign mobile application UI/UX"
}
```

**Response (201)**
```json
{
  "success": true,
  "message": "Project created successfully",
  "data": {
    "_id": "60d5ec49c1234567890abcde",
    "title": "Mobile App Redesign",
    "description": "Redesign mobile application UI/UX",
    "owner": {
      "_id": "60d5ec49c1234567890abc00",
      "name": "John Owner",
      "email": "john@example.com"
    },
    "members": [],
    "status": "active",
    "createdAt": "2026-05-03T10:30:00Z"
  }
}
```

---

### 2️⃣ GET ALL PROJECTS
```
GET /api/projects
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "success": true,
  "data": [
    {
      "_id": "60d5ec49c1234567890abcde",
      "title": "Mobile App Redesign",
      "owner": { "_id": "...", "name": "John Owner" },
      "members": [
        {
          "user": { "_id": "...", "name": "Jane Member" },
          "role": "member"
        },
        {
          "user": { "_id": "...", "name": "Bob Viewer" },
          "role": "viewer"
        }
      ],
      "userRole": "owner",
      "status": "active"
    }
  ],
  "count": 1
}
```

---

### 3️⃣ ADD MEMBER (Owner only)
```
POST /api/projects/{projectId}/members
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "memberId": "60d5ec49c1234567890abc11",
  "role": "member"
}
```

**Roles:** `owner`, `member`, `viewer`

**Response (200)**
```json
{
  "success": true,
  "message": "Member added successfully with member role",
  "data": {
    "_id": "60d5ec49c1234567890abcde",
    "members": [
      {
        "user": {
          "_id": "60d5ec49c1234567890abc11",
          "name": "Jane Member",
          "email": "jane@example.com"
        },
        "role": "member"
      }
    ]
  }
}
```

---

### 4️⃣ GET PROJECT MEMBERS
```
GET /api/projects/{projectId}/members
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "success": true,
  "data": [
    {
      "user": {
        "_id": "60d5ec49c1234567890abc00",
        "name": "John Owner",
        "email": "john@example.com"
      },
      "role": "owner"
    },
    {
      "user": {
        "_id": "60d5ec49c1234567890abc11",
        "name": "Jane Member",
        "email": "jane@example.com"
      },
      "role": "member"
    },
    {
      "user": {
        "_id": "60d5ec49c1234567890abc22",
        "name": "Bob Viewer",
        "email": "bob@example.com"
      },
      "role": "viewer"
    }
  ],
  "count": 3
}
```

---

### 5️⃣ UPDATE MEMBER ROLE (Owner only)
```
PUT /api/projects/{projectId}/members/{memberId}/role
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "role": "viewer"
}
```

**Response (200)**
```json
{
  "success": true,
  "message": "Member role updated successfully",
  "data": {
    "members": [
      {
        "user": { "_id": "...", "name": "Jane Member" },
        "role": "viewer"
      }
    ]
  }
}
```

---

### 6️⃣ REMOVE MEMBER (Owner only)
```
DELETE /api/projects/{projectId}/members/{memberId}
Authorization: Bearer <owner_token>
```

**Response (200)**
```json
{
  "success": true,
  "message": "Member removed successfully",
  "data": {
    "members": []
  }
}
```

---

### 7️⃣ UPDATE PROJECT (Owner only)
```
PUT /api/projects/{projectId}
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "title": "Updated Project Title",
  "description": "Updated description",
  "status": "completed"
}
```

---

### 8️⃣ DELETE PROJECT (Owner only)
```
DELETE /api/projects/{projectId}
Authorization: Bearer <owner_token>
```

---

## 🛡️ Error Scenarios

### ❌ Non-Owner Tries to Update Project
```
PUT /api/projects/{projectId}
Authorization: Bearer <member_token>
```

**Response (403)**
```json
{
  "success": false,
  "message": "Only project owner can perform this action"
}
```

### ❌ Viewer Tries to Create Task
```
POST /api/projects/{projectId}/tasks
Authorization: Bearer <viewer_token>

{
  "title": "New Task"
}
```

**Response (403)**
```json
{
  "success": false,
  "message": "Only project members can perform this action"
}
```

### ❌ Non-Member Accesses Project
```
GET /api/projects/{projectId}
Authorization: Bearer <non_member_token>
```

**Response (403)**
```json
{
  "success": false,
  "message": "You do not have access to this project"
}
```

---

## 📝 Schema Update

### Old Members Array (Legacy)
```javascript
members: [ObjectId, ObjectId, ...]
```

### New Members Array (RBAC)
```javascript
members: [
  {
    user: ObjectId,
    role: "owner" | "member" | "viewer"
  }
]
```

---

## 🔧 Middleware Used

### `checkProjectAccess`
- Allows: Owner, any role member
- Blocks: Non-members

### `checkProjectOwner`
- Allows: Only owner (or system admin)
- Blocks: All others

### `checkProjectRole(...roles)`
- Allows: Specified roles
- Example: `checkProjectRole('owner', 'member')`

---

## 📚 Complete Postman Flow

```
1. Register 3 users
2. User 1 creates project (becomes owner)
3. User 1 adds User 2 as "member"
4. User 1 adds User 3 as "viewer"
5. User 2 can create tasks ✅
6. User 3 cannot create tasks ❌
7. User 1 updates User 3 role to "member"
8. User 3 can now create tasks ✅
9. User 2 tries to remove User 3 ❌ (needs owner)
10. User 1 removes User 3 ✅
```

---

## ✅ Best Practices

1. **Always check req.userProjectRole** after middleware
2. **Use checkProjectOwner** for sensitive operations
3. **Use checkProjectAccess** for viewing operations
4. **Include role in responses** for UI rendering
5. **Validate role values** on all member updates
6. **Log access attempts** for security auditing

---

## 🚀 Server Implementation

The system automatically enforces roles:
- Schema indexes on `owner` and `members.user` for fast queries
- Middleware validates on every request
- Roles populated in responses
- Admin always has override access
