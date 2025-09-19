# Comic Management System - Frontend

A modern React frontend for the Comic Management System, built with TailwindCSS and featuring a comprehensive admin dashboard and user interface.

## Features

### User Features
- **Authentication**: Register, login, and profile management with JWT tokens
- **Comic Browsing**: Browse, search, and filter comics by genre, publisher, rating, and more
- **Comic Details**: View detailed comic information with ratings and reviews
- **Reviews & Ratings**: Write, edit, and delete reviews; rate comics (1-5 stars)
- **Favorites**: Add/remove comics from favorites list
- **Responsive Design**: Mobile-first design that works on all devices

### Admin Features
- **Dashboard**: Overview of system statistics and recent activity
- **Comic Management**: Create, edit, delete, and manage comics with image uploads
- **Publisher Management**: Manage publisher information
- **Genre Management**: Create and manage genre categories
- **Review Moderation**: View and delete user reviews
- **User Management**: View user information and manage accounts

## Tech Stack

- **React 18** - Frontend framework
- **React Router 6** - Client-side routing
- **TailwindCSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls
- **React Hot Toast** - Toast notifications
- **Lucide React** - Icon library

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Backend API running on `http://localhost:8000`

### Installation

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file:
   ```
   REACT_APP_API_BASE_URL=http://localhost:8000
   REACT_APP_API_TIMEOUT=10000
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ComicCard.js
│   │   ├── Footer.js
│   │   ├── LoadingSpinner.js
│   │   ├── Modal.js
│   │   ├── Navbar.js
│   │   └── StarRating.js
│   ├── contexts/           # React contexts
│   │   └── AuthContext.js
│   ├── pages/              # Page components
│   │   ├── admin/          # Admin pages
│   │   │   ├── Comics.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Genres.js
│   │   │   ├── Publishers.js
│   │   │   └── Reviews.js
│   │   ├── ComicDetail.js
│   │   ├── Comics.js
│   │   ├── Favorites.js
│   │   ├── Home.js
│   │   ├── Login.js
│   │   ├── Profile.js
│   │   └── Register.js
│   ├── services/           # API services
│   │   └── api.js
│   ├── App.js              # Main app component
│   ├── index.js            # Entry point
│   └── index.css           # Global styles
├── package.json
├── tailwind.config.js
└── README.md
```

## API Integration

The frontend communicates with the FastAPI backend through the `api.js` service layer:

- **Authentication**: JWT token management
- **Users**: User CRUD operations
- **Comics**: Comic management with image uploads
- **Reviews**: Review creation and management
- **Ratings**: Rating system with statistics
- **Favorites**: User favorites management
- **Publishers**: Publisher management (admin only)
- **Genres**: Genre management (admin only)

## Authentication

- JWT tokens stored in localStorage
- Automatic token refresh and logout on expiration
- Protected routes for authenticated users
- Admin-only routes with role-based access control

## Key Components

### ComicCard
Reusable component for displaying comic information with:
- Image display with fallback
- Rating display
- Genre tags
- Favorite button
- Status badges

### StarRating
Interactive star rating component with:
- Visual rating display
- Interactive rating input
- Customizable size and behavior

### Modal
Reusable modal component for:
- Forms and confirmations
- Image previews
- Content display

## Responsive Design

The application is fully responsive with:
- Mobile-first approach
- Breakpoints for tablet and desktop
- Touch-friendly interface
- Optimized navigation for mobile

## State Management

- React Context for authentication state
- Local component state for UI interactions
- API service layer for data management

## Error Handling

- Global error handling with toast notifications
- Form validation with error messages
- Loading states for better UX
- Graceful fallbacks for missing data

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Responsive design for all screen sizes

## Development

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Code Style

- ESLint configuration included
- Prettier for code formatting
- Consistent component structure
- Clear naming conventions

## Deployment

The frontend can be deployed to any static hosting service:

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Deploy the `build` folder** to your hosting service

3. **Update API URL** in production environment variables

## Contributing

1. Follow the existing code style
2. Add proper error handling
3. Include loading states
4. Test on multiple devices
5. Update documentation as needed

## License

This project is part of the Comic Management System.
