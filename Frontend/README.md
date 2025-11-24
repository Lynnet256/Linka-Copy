# Linka-Frontend-New

A modern, responsive React frontend application for the Linka marketplace platform. This is a restored and complete version of the Linka frontend application.

## Features

- **Modern React Application** built with TypeScript and Vite
- **Responsive Design** using Tailwind CSS
- **Component-Based Architecture** with reusable UI components
- **State Management** using React Context API
- **Routing** with React Router
- **Authentication System** with JWT token support
- **Mobile Money Integration** for payments
- **Image Upload** capabilities
- **Category Management** for listings
- **Search & Filter** functionality

## Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **UI Components**: Custom components with modern design
- **State Management**: React Context API
- **HTTP Client**: Axios for API requests
- **Date Handling**: date-fns
- **Form Handling**: React forms with validation

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── layout/         # Layout components (Header, Footer, etc.)
│   └── ui/             # UI components (Button, Card, Input, etc.)
├── pages/              # Page components
├── services/           # API services
├── contexts/           # React contexts
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
├── types/              # TypeScript type definitions
├── utils/              # Helper functions
└── assets/             # Static assets
```

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Linka-Frontend-New
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Configure environment variables in `.env.local`:
```env
VITE_API_URL=your_api_url
VITE_APP_NAME=Linka
```

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

Build the application for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Key Components

### Pages
- **Home** - Main landing page with featured listings
- **Categories** - Browse listings by category
- **ListingDetail** - Detailed view of a specific listing
- **Login/Register** - User authentication
- **PostAd** - Create new listings
- **Profile** - User profile management
- **Search** - Search and filter listings

### Features
- Responsive design for mobile and desktop
- Real-time search and filtering
- Image upload and management
- Mobile money integration for payments
- User authentication and authorization
- Category management
- Listing management

## Deployment

The application can be deployed to various platforms:
- Vercel (recommended for React apps)
- Netlify
- AWS S3 + CloudFront
- Any static hosting service

### Vercel Deployment

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on every push to main branch

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes and commit: `git commit -m 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.