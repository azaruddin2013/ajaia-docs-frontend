# Ajaia Docs – Collaborative Document Editor

A lightweight collaborative document editor inspired by Google Docs. Users can create, edit, save, and manage documents, share documents with other registered users, assign Viewer or Editor permissions, and upload or download text and Markdown attachments.

## Technology Stack

### Backend
- PHP 8.2+
- Laravel 12
- MySQL
- Laravel Sanctum API Authentication
- RESTful APIs
- https://github.com/azaruddin2013/ajaia-docs-backend
### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- TipTap Rich Text Editor
- Axios
- React Router
- Lucide React Icons
- https://github.com/azaruddin2013/ajaia-docs-frontend
## Features

- User login and logout.
- Create, rename, edit, and reopen documents.
- Rich text editing:
  - Bold
  - Italic
  - Underline
  - Headings
  - Bullet lists
  - Numbered lists
- Save document content in MySQL.
- Share documents with registered users using email.
- Assign Viewer and Editor permissions.
- Update or remove sharing permissions.
- Separate owned and shared documents.
- Upload and download `.txt` and `.md` attachments.
- Backend authorization for document and attachment operations.

## Project Structure

```text
ajaia-docs/
│
├── ajaia-docs-backend/
│   ├── app/
│   ├── database/
│   ├── routes/
│   ├── storage/
│   └── .env
│
└── ajaia-docs-frontend/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   └── types/
    ├── package.json
    └── vite.config.ts
```

## Requirements

- PHP 8.2 or newer
- Composer
- npm
- MySQL
- Git

## Backend Installation

1. Navigate to the backend directory:

```bash
cd ajaia-docs-backend
```

2. Install dependencies:

```bash
composer install
```

3. Create your environment file:

```bash
cp .env.example .env
```

4. Generate the application key:

```bash
php artisan key:generate
```

5. Create a MySQL database named:

```text
ajaia_docs
```

6. Configure your `.env` database settings:

```env
APP_NAME="Ajaia Docs"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ajaia_docs
DB_USERNAME=root
DB_PASSWORD=
```

Adjust the database username and password according to your environment.

7. Run migrations and seed demo users:

```bash
php artisan migrate --seed
```

8. Clear configuration cache:

```bash
php artisan config:clear
```

9. Start the backend server:

```bash
php artisan serve
```

Backend URL:

`http://127.0.0.1:8000`

## Frontend Installation

1. Open another terminal and navigate to:

```bash
cd ajaia-docs-frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

The frontend API configuration should point to the Laravel backend API:

`http://127.0.0.1:8000/api`

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Owner | azharowner@ajaia.io | admin |
| Editor | azhareditor@ajaia.io | admin |

These are local demo credentials. Use separate secure credentials for production.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/login` | User login |
| GET | `/api/user` | Get authenticated user |
| POST | `/api/logout` | User logout |
| GET | `/api/documents` | List owned and shared documents |
| POST | `/api/documents` | Create document |
| GET | `/api/documents/{id}` | Get document |
| PUT | `/api/documents/{id}` | Update document |
| DELETE | `/api/documents/{id}` | Delete document |
| GET | `/api/documents/{id}/shares` | List shared users |
| POST | `/api/documents/{id}/shares` | Share document |
| PUT | `/api/documents/{id}/shares/{share}` | Update permission |
| DELETE | `/api/documents/{id}/shares/{share}` | Remove access |
| GET | `/api/documents/{id}/attachments` | List attachments |
| POST | `/api/documents/{id}/attachments` | Upload attachment |
| GET | `/api/documents/{id}/attachments/{attachment}/download` | Download attachment |
| DELETE | `/api/documents/{id}/attachments/{attachment}` | Delete attachment |

All document and attachment endpoints require authentication using a Sanctum Bearer token.

## Permission System

**Owner**
- Create and manage owned documents.
- Edit document content.
- Share documents.
- Change permissions.
- Remove shared users.

**Editor**
- View shared documents.
- Edit and save document content.
- Manage attachments where permitted by the backend.

**Viewer**
- View shared documents.
- Cannot edit document content.
- Cannot upload or delete attachments.



## Deployment Notes

For production deployment:

1. Deploy the Laravel backend to a PHP-compatible hosting environment.
2. Configure production MySQL credentials.
3. Set `APP_ENV=production` and `APP_DEBUG=false`.
4. Configure the frontend API base URL to the deployed backend.
5. Build the React frontend:

```bash
npm run build
```

6. Deploy the generated `dist` directory to a static hosting provider.
7. Configure Laravel CORS to allow the deployed frontend domain.
8. Ensure private attachment storage is persistent and accessible only through authorized download endpoints.
9. Use HTTPS and secure production credentials.

## Author

Full Stack Developer

**Project:** Ajaia Collaborative Document Editor Mohammed azaruddin
