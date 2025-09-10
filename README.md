# MongApp - MongoDB GraphQL Next.js Boilerplate

A modern full-stack boilerplate application built with MongoDB, GraphQL (Type-GraphQL & Apollo), and Next.js with TypeScript.

## Tech Stack

### Backend (API)
- **Node.js** with TypeScript
- **Apollo Server Express** for GraphQL
- **MongoDB** with Mongoose & Typegoose
- **Type-GraphQL** for type-safe GraphQL schemas
- **JWT** for authentication
- **bcryptjs** for password hashing

### Frontend (APP)
- **Next.js 14** with TypeScript
- **Apollo Client** for GraphQL
- **Tailwind CSS** for styling
- **GraphQL Code Generator** for type-safe operations
- **js-cookie** for token management

## Project Structure

```
mongapp/
├── api/                    # Backend GraphQL API
│   ├── src/
│   │   ├── server/        # Express & Apollo Server setup
│   │   ├── models/        # MongoDB models
│   │   ├── schema/        # GraphQL type definitions
│   │   ├── resolvers/     # GraphQL resolvers
│   │   ├── middleware/    # Auth middleware
│   │   ├── utils/         # Utility functions
│   │   └── types/         # TypeScript types
│   ├── package.json
│   └── tsconfig.json
│
└── app/                    # Frontend Next.js application
    ├── src/
    │   ├── pages/         # Next.js pages
    │   ├── contexts/      # React contexts (Auth)
    │   ├── graphql/       # GraphQL queries/mutations
    │   ├── generated/     # Generated GraphQL types
    │   ├── lib/           # Apollo Client setup
    │   └── styles/        # Global styles
    ├── package.json
    └── codegen.yml
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

### Installation

1. **Clone the repository:**
```bash
cd mongapp
```

2. **Set up the API:**
```bash
cd api
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

3. **Set up the Frontend:**
```bash
cd ../app
npm install
cp .env.local.example .env.local
# Edit .env.local if needed (default points to localhost:4000)
```

### Running the Application

1. **Start MongoDB** (if running locally):
```bash
mongod
```

2. **Start the API server:**
```bash
cd api
npm run dev
```
The GraphQL API will be available at `http://localhost:4000/graphql`

3. **Start the Next.js app** (in a new terminal):
```bash
cd app
npm run dev
```
The web app will be available at `http://localhost:3000`

### Generate GraphQL Types

After the API is running, generate TypeScript types for the frontend:

```bash
cd app
npm run codegen
```

## Features

- ✅ User registration and login
- ✅ JWT authentication
- ✅ Protected routes
- ✅ Type-safe GraphQL operations
- ✅ MongoDB integration with Mongoose
- ✅ Responsive UI with Tailwind CSS
- ✅ TypeScript throughout
- ✅ Hot-reloading in development

## Environment Variables

### API (.env)
```
MONGODB_URI=mongodb://localhost:27017/mongapp
PORT=4000
NODE_ENV=development
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

### APP (.env.local)
```
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql
```

## Available Scripts

### API
- `npm run dev` - Start development server with nodemon
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Start production server

### APP
- `npm run dev` - Start Next.js development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run codegen` - Generate GraphQL types

## GraphQL Schema

The boilerplate includes basic User operations:

### Queries
- `me` - Get current user
- `users` - Get all users
- `user(id)` - Get user by ID

### Mutations
- `register` - Create new user account
- `login` - Authenticate user

## Extending the Boilerplate

### Adding New Models
1. Create model in `api/src/models/`
2. Create GraphQL schema in `api/src/schema/`
3. Create resolver in `api/src/resolvers/`
4. Add resolver to schema builder in `api/src/server/index.ts`

### Adding New Pages
1. Create page in `app/src/pages/`
2. Add GraphQL operations in `app/src/graphql/`
3. Run `npm run codegen` to generate types
4. Use generated hooks in your components

## Production Deployment

### API
1. Build the TypeScript code: `npm run build`
2. Set production environment variables
3. Run: `npm run start`

### APP
1. Build the Next.js app: `npm run build`
2. Set production environment variables
3. Run: `npm run start`

## License

MIT