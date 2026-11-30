# Backend

Student, teacher, admin, and superadmin accounts use the shared `users` collection. To preserve existing accounts in the legacy `students`, `admins`, and `superadmins` collections, run `npm run migrate:users` from this directory before deploying the shared models. The migration keeps the source collections unchanged and stops if it finds duplicate email addresses.


backend/src/
├── controller/               # MVC Controllers
│   ├── adminController.js
│   ├── authController.js
│   ├── batchController.js
│   ├── index.js
│   ├── studentController.js
│   └── teacherController.js
├── model/                    # MVC Models / Schemas
│   ├── adminSchema.js
│   ├── attendaceSchema.js
│   ├── batchSchema.js
│   ├── courseSchema.js
│   ├── studentSchema.js
│   ├── superadminSchema.js
│   ├── teacherSchema.js
│   └── userSchema.js
├── routes/
│   └── api/                  # Pure API Routers
│       ├── admin.js
│       ├── auth.js
│       ├── student.js
│       ├── superadminBatches.js
│       └── teacher.js
├── index.js                  # Main server entrypoint
├── migrateLegacyUsers.js
└── seedDefaultSuperadmin.js