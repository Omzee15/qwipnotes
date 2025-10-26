# NoteShare Frontend

A modern, professional desktop web application for sharing and discovering academic documents and notes.

## ✨ Features

### 🎨 Modern UI/UX
- **Light & Dark Theme** - Toggle between themes with persistent preference
- **Responsive Design** - Optimized for desktop with mobile support
- **Material Design** - Built with Material-UI v7 components
- **Smooth Animations** - Professional transitions and hover effects

### 📄 Document Management
- **Drag & Drop Upload** - Easy file upload with visual feedback
- **Grid/List View** - Toggle between viewing modes
- **Advanced Search** - Search by title, description, and tags
- **Tag System** - Organize and discover content with tags

### 👤 User Experience
- **Real-time Validation** - Instant feedback on forms
- **Toast Notifications** - Clear success/error messages
- **Loading States** - Skeleton loaders and progress indicators
- **Error Recovery** - Graceful error handling with error boundary

### 🔐 Authentication
- **Secure Login/Register** - With form validation
- **Password Visibility Toggle** - Better password input UX
- **Profile Management** - Edit profile with avatar upload

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

## 🏗️ Architecture

### Tech Stack
- **React 19** - Latest React with hooks
- **Vite** - Fast build tool and dev server
- **Material-UI v7** - Component library
- **React Router v7** - Client-side routing
- **Axios** - HTTP client

### Project Structure

```
src/
├── components/       # React components
│   ├── ErrorBoundary.jsx
│   ├── Feed.jsx
│   ├── Layout.jsx
│   ├── LoadingSkeleton.jsx
│   ├── Login.jsx
│   ├── Profile.jsx
│   ├── Register.jsx
│   └── UploadDocument.jsx
├── context/         # React context providers
│   ├── AuthContext.jsx
│   ├── NotificationContext.jsx
│   └── ThemeContext.jsx
├── services/        # API and storage services
│   ├── api.js
│   └── fileStorage.js
├── theme/           # Theme configuration
│   └── theme.js
├── App.jsx          # Main app component
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## 🎯 Key Components

### Feed
- Document discovery with search
- Grid/List view toggle
- Tag filtering
- Empty states

### Upload
- Drag-and-drop interface
- File preview
- Progress bar
- Form validation

### Profile
- User information display
- Document management
- Avatar upload
- Statistics

## 🎨 Theming

The app includes professionally designed light and dark themes:

```javascript
import { useTheme } from './context/ThemeContext';

function MyComponent() {
  const { mode, toggleTheme } = useTheme();
  // mode is 'light' or 'dark'
  // toggleTheme() switches between themes
}
```

## 📢 Notifications

Toast notifications for user feedback:

```javascript
import { useNotification } from './context/NotificationContext';

function MyComponent() {
  const { showSuccess, showError, showWarning, showInfo } = useNotification();
  
  showSuccess('Operation completed!');
  showError('Something went wrong');
}
```

## 🔒 Authentication

Protected routes and auth context:

```javascript
import { useAuth } from './context/AuthContext';

function MyComponent() {
  const { user, login, logout } = useAuth();
  // user object contains user data
  // login(userData, token) to authenticate
  // logout() to sign out
}
```

## 🐛 Error Handling

- **Error Boundary** - Catches React errors
- **API Error Handling** - User-friendly error messages
- **Form Validation** - Real-time field validation
- **Loading States** - Skeleton loaders during data fetch

## 📱 Responsive Design

Breakpoints:
- Mobile: < 600px
- Tablet: 600px - 960px
- Desktop: > 960px

## ♿ Accessibility

- WCAG 2.1 compliant color contrast
- Keyboard navigation support
- ARIA labels and roles
- Focus indicators
- Screen reader friendly

## 🔧 Configuration

### Environment Variables

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8086/api/v1
```

### API Integration

API endpoints configured in `src/services/api.js`:
- Authentication
- User management
- Document operations
- Feed and search

## 📊 Performance

- Code splitting ready
- Optimized bundle size
- Efficient re-renders
- Lazy loading support
- Asset optimization

## 🤝 Contributing

1. Follow existing code style
2. Add proper error handling
3. Include loading states
4. Write semantic HTML
5. Test on different screen sizes

## 📝 License

This project is part of the NoteShare application.

## 📚 Learn More

- [React Documentation](https://react.dev/)
- [Material-UI Documentation](https://mui.com/)
- [Vite Documentation](https://vitejs.dev/)
- [React Router Documentation](https://reactrouter.com/)

## 🎉 Recent Updates

See [IMPROVEMENTS.md](./IMPROVEMENTS.md) for a detailed list of recent enhancements and features.

