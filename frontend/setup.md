# Frontend Setup Instructions

## Quick Start

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   # Copy the example environment file
   cp env.example .env
   
   # Edit the .env file with your API URL
   # Default: REACT_APP_API_BASE_URL=http://localhost:8000
   ```

4. **Start the development server:**
   ```bash
   npm start
   ```

5. **Open your browser:**
   Navigate to `http://localhost:3000`

## Environment Variables

Create a `.env` file in the frontend directory with:

```env
REACT_APP_API_BASE_URL=http://localhost:8000
REACT_APP_API_TIMEOUT=10000
```

## Default Admin Credentials

- **Email:** admin@comicapp.com
- **Password:** admin123

## Features Overview

### User Features
- ✅ User registration and login
- ✅ Browse and search comics
- ✅ View comic details with ratings and reviews
- ✅ Rate comics (1-5 stars)
- ✅ Write and manage reviews
- ✅ Add/remove favorites
- ✅ User profile management

### Admin Features
- ✅ Admin dashboard with statistics
- ✅ Manage comics (create, edit, delete)
- ✅ Manage publishers
- ✅ Manage genres
- ✅ Moderate reviews
- ✅ User management

## Troubleshooting

### Common Issues

1. **API Connection Error:**
   - Ensure the backend is running on `http://localhost:8000`
   - Check the `REACT_APP_API_BASE_URL` in your `.env` file

2. **CORS Issues:**
   - The backend should have CORS enabled for `http://localhost:3000`

3. **Authentication Issues:**
   - Clear localStorage and try logging in again
   - Check if the JWT token is being sent correctly

4. **Build Issues:**
   - Delete `node_modules` and `package-lock.json`
   - Run `npm install` again

### Development Tips

1. **Hot Reload:** The app automatically reloads when you make changes
2. **Console Logs:** Check browser console for API errors
3. **Network Tab:** Use browser dev tools to monitor API calls
4. **Responsive Testing:** Test on different screen sizes

## Production Build

To create a production build:

```bash
npm run build
```

The build files will be in the `build` directory, ready for deployment.

## API Endpoints Used

The frontend uses these main API endpoints:

- `POST /auth/login` - User login
- `POST /users/` - User registration
- `GET /comics/` - Get comics list
- `GET /comics/{id}` - Get comic details
- `POST /comics/` - Create comic (admin)
- `PUT /comics/{id}` - Update comic (admin)
- `DELETE /comics/{id}` - Delete comic (admin)
- `GET /genres/` - Get genres
- `POST /genres/` - Create genre (admin)
- `GET /publishers/` - Get publishers
- `POST /publishers/` - Create publisher (admin)
- `POST /reviews/` - Create review
- `POST /ratings/` - Add/update rating
- `POST /favorites/` - Add favorite
- And many more...

## Next Steps

1. **Customize the UI:** Modify colors, fonts, and styling in `tailwind.config.js`
2. **Add Features:** Implement additional functionality as needed
3. **Deploy:** Deploy to your preferred hosting service
4. **Monitor:** Set up error tracking and analytics

## Support

If you encounter any issues:

1. Check the browser console for errors
2. Verify the backend API is running
3. Check network connectivity
4. Review the API documentation

