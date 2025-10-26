# QwipNotes

AI-Powered Academic Document Sharing Platform

Share knowledge, discover insights, collaborate with peers

---

## 🌟 Features

### 📚 Document Management
- **Upload & Share**: Upload documents in PDF, DOC, DOCX, and TXT formats
- **Smart Organization**: Tag-based categorization for easy discovery
- **Public/Private Sharing**: Control who can access your documents
- **File Integrity**: SHA-256 hash verification for uploaded files

### 🎨 Modern UI/UX
- **Light & Dark Themes**: Toggle between themes with persistent preference
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Drag & Drop Upload**: Intuitive file upload with visual feedback
- **Grid/List Views**: Switch between viewing modes for documents
- **Real-time Notifications**: Toast messages for all user actions

### 🔍 Discovery & Search
- **Advanced Search**: Search by title, description, and tags
- **Smart Feed**: Discover documents from the community
- **User Profiles**: View other users' shared documents
- **Tag Filtering**: Find documents by specific topics

### 👤 User Experience
- **Secure Authentication**: JWT-based authentication system
- **Profile Customization**: Upload avatars and customize your bio
- **Document Statistics**: Track your uploads and engagement
- **Form Validation**: Real-time validation with helpful error messages

### 🎯 Desktop-Optimized
- **Keyboard Accessibility**: Full keyboard navigation support
- **Hover Effects**: Smooth animations and transitions
- **Multi-column Layouts**: Efficient use of screen space
- **Loading Skeletons**: Professional loading states
- **Error Recovery**: Graceful error handling with error boundaries

---

## 🚀 Technology Stack

### Backend
- **Go 1.21+**: High-performance server
- **Gin**: Fast HTTP web framework
- **PostgreSQL**: Robust database with GORM
- **JWT**: Secure authentication
- **Zap**: Structured logging
- **bcrypt**: Password hashing

### Frontend
- **React 19**: Modern UI library
- **Vite**: Lightning-fast build tool
- **Material-UI v7**: Professional component library
- **React Router v7**: Client-side routing
- **Axios**: HTTP client
- **Web Crypto API**: Browser-native encryption

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Go 1.21 or higher**: [Download Go](https://golang.org/dl/)
- **Node.js 18 or higher**: [Download Node.js](https://nodejs.org/)
- **PostgreSQL 12 or higher**: [Download PostgreSQL](https://www.postgresql.org/download/)
- **Git**: [Download Git](https://git-scm.com/downloads)

---

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Omzee15/qwipnotes.git
cd qwipnotes
```

### 2. Backend Setup

#### Install Dependencies
```bash
cd backend
go mod download
```

#### Configure Environment Variables
Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=8086

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password
DB_NAME=qwipnotes

# JWT Configuration
JWT_SECRET=your-super-secret-key-change-this-in-production

# Environment
ENVIRONMENT=development
```

#### Create Database
```bash
# Using psql
psql -U postgres
CREATE DATABASE qwipnotes;
\q

# Or using createdb
createdb qwipnotes
```

#### Run Database Migrations
The application will automatically create tables on first run.

#### Start Backend Server
```bash
go run cmd/api/main.go
```

The backend will start on `http://localhost:8086`

### 3. Frontend Setup

#### Install Dependencies
```bash
cd ../frontend
npm install
```

#### Configure Environment (Optional)
Create a `.env` file in the `frontend` directory if you need to customize:

```env
VITE_API_BASE_URL=http://localhost:8086/api/v1
```

#### Start Development Server
```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

---

## 🎯 Usage

### 1. Register an Account
- Navigate to `http://localhost:5173`
- Click "Register" or go to `/register`
- Fill in your details:
  - Username (min 3 characters)
  - Email (valid email format)
  - Password (min 6 characters)
  - Display Name, Bio, Field (optional)
- Click "Sign Up"

### 2. Upload Documents
- After logging in, click "Upload" in the header
- **Drag and drop** a file or click to browse
- Fill in document details:
  - **Title**: Required
  - **Description**: Optional
  - **Visibility**: Public or Private
  - **Tags**: Comma-separated (e.g., "math, physics, notes")
- Click "Upload Document"
- Watch the progress bar
- Get success notification!

### 3. Discover Documents
- **Feed**: View all public documents
- **Search**: Type keywords and press Enter
- **Grid/List Toggle**: Switch viewing modes
- **Download**: Click download button on any document
- **Filter by Tags**: Click on tags to find similar content

### 4. Manage Profile
- Click your avatar/menu
- Select "Profile"
- View your uploaded documents
- Edit your profile information
- Upload a custom avatar

---

## 📁 Project Structure

```
qwipnotes/
├── backend/
│   ├── cmd/
│   │   └── api/
│   │       └── main.go              # Application entry point
│   ├── internal/
│   │   ├── db/
│   │   │   └── db.go                # Database connection
│   │   ├── handlers/
│   │   │   ├── auth.go              # Authentication handlers
│   │   │   ├── user.go              # User profile handlers
│   │   │   ├── document.go          # Document CRUD handlers
│   │   │   └── feed.go              # Feed & search handlers
│   │   ├── middleware/
│   │   │   ├── jwt.go               # JWT authentication
│   │   │   ├── cors.go              # CORS configuration
│   │   │   └── logger.go            # Request logging
│   │   ├── models/
│   │   │   └── models.go            # Data models
│   │   └── router/
│   │       └── router.go            # Route definitions
│   ├── .env                         # Environment variables
│   ├── go.mod                       # Go dependencies
│   └── go.sum
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ErrorBoundary.jsx   # Error recovery
│   │   │   ├── Feed.jsx             # Document feed
│   │   │   ├── Layout.jsx           # App layout
│   │   │   ├── LoadingSkeleton.jsx  # Loading states
│   │   │   ├── Login.jsx            # Login page
│   │   │   ├── Profile.jsx          # User profile
│   │   │   ├── Register.jsx         # Registration page
│   │   │   └── UploadDocument.jsx   # Upload interface
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # Authentication state
│   │   │   ├── NotificationContext.jsx # Toast notifications
│   │   │   └── ThemeContext.jsx     # Theme management
│   │   ├── services/
│   │   │   ├── api.js               # API client
│   │   │   └── fileStorage.js       # File handling
│   │   ├── theme/
│   │   │   └── theme.js             # Material-UI themes
│   │   ├── App.jsx                  # Main app component
│   │   └── main.jsx                 # Entry point
│   ├── package.json                 # Dependencies
│   ├── vite.config.js              # Vite configuration
│   └── index.html
│
├── README.md                        # This file
└── QUICK_START_CHECKLIST.md       # Setup checklist
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user

### Users
- `PUT /api/v1/users/me` - Update profile (authenticated)
- `POST /api/v1/users/me/avatar` - Upload avatar (authenticated)
- `GET /api/v1/users/:uuid/documents` - Get user's documents

### Documents
- `POST /api/v1/documents` - Upload document (authenticated)
- `GET /api/v1/documents/:uuid` - Get document details
- `GET /api/v1/documents/:uuid/file` - Download file
- `PUT /api/v1/documents/:uuid` - Update document (authenticated)
- `DELETE /api/v1/documents/:uuid` - Delete document (authenticated)

### Feed & Search
- `GET /api/v1/feed` - Get public documents feed (authenticated)
- `GET /api/v1/search?q=query&type=document` - Search documents (authenticated)

### Social Features
- `POST /api/v1/documents/:uuid/like` - Like document (authenticated)
- `DELETE /api/v1/documents/:uuid/like` - Unlike document (authenticated)
- `POST /api/v1/documents/:uuid/comments` - Add comment (authenticated)
- `GET /api/v1/documents/:uuid/comments` - Get comments
- `POST /api/v1/users/:uuid/follow` - Follow user (authenticated)
- `DELETE /api/v1/users/:uuid/follow` - Unfollow user (authenticated)

---

## 🔒 Security Features

- **Password Hashing**: bcrypt with default cost
- **JWT Authentication**: Secure token-based auth
- **CORS Protection**: Configured for frontend origin
- **File Hash Verification**: SHA-256 integrity checks
- **Input Validation**: Server-side validation on all endpoints
- **SQL Injection Prevention**: GORM parameterized queries
- **XSS Protection**: React's built-in escaping

---

## 🎨 Theme System

QwipNotes includes professionally designed light and dark themes:

### Light Theme
- Clean, professional design
- Blue primary colors (#1976d2)
- High contrast for readability
- Light gray backgrounds

### Dark Theme
- Easy on the eyes
- Blue accent colors (#90caf9)
- Proper contrast ratios
- Dark charcoal backgrounds

**Theme Toggle**: Click the sun/moon icon in the header to switch themes. Your preference is saved automatically!

---

## 🐛 Troubleshooting

### Backend Issues

**Database Connection Failed**
```bash
# Check PostgreSQL is running
pg_isready

# Verify database exists
psql -l | grep qwipnotes

# Check credentials in .env file
```

**Port Already in Use**
```bash
# Find process using port 8086
lsof -i :8086

# Kill the process
kill -9 <PID>

# Or change PORT in .env
```

### Frontend Issues

**Cannot Connect to Backend**
- Ensure backend is running on port 8086
- Check CORS configuration
- Verify API_BASE_URL in frontend

**Build Errors**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

---

## 📦 Building for Production

### Backend
```bash
cd backend
go build -o bin/qwipnotes cmd/api/main.go
./bin/qwipnotes
```

### Frontend
```bash
cd frontend
npm run build
# Output will be in dist/
```

### Deployment Recommendations
- Use environment variables for all secrets
- Enable HTTPS in production
- Set up proper database backups
- Use a reverse proxy (nginx)
- Implement rate limiting
- Set up monitoring and logging

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- **Backend**: Follow Go conventions, use `gofmt`
- **Frontend**: Use ESLint rules, consistent naming
- **Commits**: Use descriptive commit messages

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Omar Abdalla (Omzee)**
- GitHub: [@Omzee15](https://github.com/Omzee15)
- Project: [QwipNotes](https://github.com/Omzee15/qwipnotes)

---

## 🙏 Acknowledgments

- Material-UI for the excellent component library
- The Go and React communities
- PostgreSQL team for the robust database
- All contributors and users

---

## 🗺️ Roadmap

### Upcoming Features
- [ ] Real-time document collaboration
- [ ] Version control for documents
- [ ] Advanced search filters
- [ ] Document analytics
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Document preview (PDF viewer)
- [ ] Markdown support
- [ ] Batch upload
- [ ] Export to multiple formats

---

## 📞 Support

For support, issues, or questions:
- Open an issue on [GitHub Issues](https://github.com/Omzee15/qwipnotes/issues)
- Check the [Documentation](https://github.com/Omzee15/qwipnotes/wiki)

---

## ⭐ Star This Project

If you find QwipNotes useful, please give it a star on GitHub! It helps others discover the project.

---

**Happy Document Sharing! 📚✨**
