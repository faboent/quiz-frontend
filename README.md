# Quiz Application Frontend

A React-based quiz application frontend built with TypeScript, Vite, and Tailwind CSS.

## Prerequisites

- Node.js (v18+ recommended)
- npm or pnpm
- Backend server running (see backend README)

## Setup Instructions

### 1. Install Dependencies

```bash
# Install all required dependencies
npm install
```

### 2. Environment Setup

Create a `.env` file in the frontend root directory:

```env
# Local Development
VITE_API_URL=http://localhost:3000/api

# Production (after deployment)
# VITE_API_URL=https://your-backend-url.vercel.app/api
```

### 3. Running the Application

```bash
# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## Features

- User Authentication (Login/Register)
- Questions Management
  - View all questions
  - Add new questions
  - Edit existing questions
  - Delete questions
- Quiz Interface
  - Take quizzes
  - Timer functionality
  - Progress tracking
  - Immediate results

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
│   ├── Auth.tsx   # Login/Register page
│   ├── Questions.tsx # Questions management
│   └── Quiz.tsx   # Quiz interface
├── store/         # Zustand state management
├── types/         # TypeScript interfaces
└── utils/         # Utility functions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Testing

### Demo Account
```
Email: demo@example.com
Password: demo123
```

## Deployment (Vercel)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables:
   - `VITE_API_URL`: Your backend API URL
4. Deploy!

## Technologies Used

- React 18+
- TypeScript
- Vite
- Tailwind CSS
- Zustand (State Management)
- React Router v6
- Axios
- React Hot Toast

## Common Issues

### API Connection Issues
- Ensure backend server is running
- Check VITE_API_URL in .env
- Verify CORS settings in backend

### Authentication Issues
- Check browser console for errors
- Verify localStorage tokens
- Ensure backend JWT verification is working

### Styling Issues
- Run `npm install` to ensure Tailwind is installed
- Check PostCSS configuration
- Clear browser cache

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request