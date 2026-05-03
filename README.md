# 🎯 Task Manager

## 1. 📖 Project Overview
Task Manager is a full-stack task management web application. It helps teams organize their work by allowing them to create projects, assign tasks, and track progress. The app ensures that only the right people can edit or delete tasks using a secure role-based access system.

---

## 2. 🚀 Features
* **User Authentication**: Secure Register and Login using JWT.
* **Role-Based Access Control**: Different permissions for Admins, Members, and Viewers.
* **Project Management**: Easily create, view, and manage team projects.
* **Task Management**: Create tasks, assign them to members, update status, and delete them.
* **Dashboard**: Get a quick overview and see task statistics at a glance.
* **Protected Routes**: Secure pages that only logged-in users can see.
* **API Integration**: Smooth communication between the frontend and backend.

---

## 3. 🛠️ Tech Stack
* **Frontend**: React + Vite + Tailwind CSS + Zustand
* **Backend**: Node.js + Express
* **Database**: MongoDB

---

## 4. 📂 Folder Structure
The project is split into two main folders:
* `frontend/` - Contains all the React UI code, styles, and state management.
* `backend/` - Contains the Node.js server, API routes, database models, and authentication logic.

---

## 5. ⚙️ Setup Instructions

Follow these steps to run the project on your local machine.

### Backend Setup
1. Open your terminal and go to the backend folder:
   ```bash
   cd backend
   ```
2. Install the necessary packages:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `backend/` folder and add your environment variables (see section 6).
4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Open a new terminal and go to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install the necessary packages:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `frontend/` folder and add your environment variables.
4. Start the frontend application:
   ```bash
   npm run dev
   ```

---

## 6. 🔐 Environment Variables

You need to create a `.env` file in both the frontend and backend folders. 

**Backend `.env` file:**
```env
MONGO_URI=your_mongo_url
JWT_SECRET=your_secret
PORT=5555
```

**Frontend `.env` file:**
```env
VITE_API_URL=http://localhost:5555/api
```

---

## 7. 🧪 How to Use

Here is how you can use the app step-by-step:
1. **Register User**: Create a new account.
2. **Login**: Sign in with your email and password.
3. **Create Project**: Click on "Create Project" to start a new workspace.
4. **Add Members**: Add your teammates to the project so they can collaborate.
5. **Create Tasks**: Inside the project, create tasks and assign them to members.
6. **Manage Tasks**: Update task progress or delete tasks you no longer need.

---

## 8. 📌 Roles Explanation

The app uses roles to keep your data safe:
* **Admin** → Has full control. Can create, edit, and delete anything.
email:[admin@test.com]
password:[123456]
* **Member** → Can only update the tasks that are assigned to them.
email:[member@test.com]
password:[123456]
* **Viewer** → Can only read and view projects. Cannot make any changes.
email:[viewer@test.com]
password:[1234313]
---

## 9. 🐞 Common Issues (IMPORTANT)

If you run into problems, check these common issues:
* **Backend not running**: Make sure you ran `npm run dev` in the backend folder.
* **Wrong API URL**: Check that your `VITE_API_URL` exactly matches your backend port.
* **Token missing**: If you get logged out instantly, try logging in again to get a fresh token.
* **MongoDB not connected**: Make sure your `MONGO_URI` is correct and your database allows your IP address.

---

## 10. 📸 Screenshots
Login Page :
*![alt text](image-3.png)*

Admin View :
*(![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)*

Member View :
*![alt text](image-4.png)
![alt text](image-5.png)*

New Member Added :
*![alt text](image-6.png)
![alt text](image-7.png)

---

## 11. 👨‍💻 Author

Abhishek Sharma
