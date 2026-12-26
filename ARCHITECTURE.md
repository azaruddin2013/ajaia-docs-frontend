# Architecture – Ajaia Docs

## 1. Overview

Ajaia Docs follows a client-server architecture with a React frontend communicating with a Laravel REST API backend.

The application uses MySQL for persistent data storage and Laravel Sanctum for API authentication.

The architecture separates frontend presentation, backend business logic, authentication, authorization, and data persistence.

## 2. High-Level Architecture

```text
+-----------------------------+
|       React Frontend        |
|                             |
| React + TypeScript          |
| Vite + Tailwind CSS         |
| TipTap Rich Text Editor     |
| Axios + React Router        |
+--------------+--------------+
               |
               | HTTP / REST API
               | Bearer Token
               |
+--------------v--------------+
|       Laravel Backend       |
|                             |
| Laravel 12                  |
| Sanctum Authentication      |
| API Controllers             |
| Request Validation          |
| Authorization Logic         |
| Document Management         |
| Sharing Management          |
| Attachment Management      |
+--------------+--------------+
               |
       +-------+-------+
       |               |
+------v------+ +------v-------+
|   MySQL     | | File Storage |
|             | |              |
| Users       | | TXT / MD     |
| Documents   | | Attachments |
| Shares      | |              |
| Attachments | |              |
+-------------+ +--------------+
```

## 3. Frontend Architecture

The frontend is developed using React and TypeScript.

### Main Modules

**Pages**
- Login: Handles user authentication.
- Dashboard: Displays owned and shared documents.
- DocumentEditor: Loads and edits document content.

**Components**
- DocumentSharing: Manages sharing, user permissions, and access removal.
- DocumentAttachments: Handles attachment uploads, downloads, and deletion.
- ProtectedRoute: Restricts access to authenticated pages.

**Context**
- AuthContext: Maintains authenticated user information and login/logout functionality.

**API**
- Axios configuration centralizes API requests.
- Request interceptor attaches the Sanctum Bearer token from local storage.

**Rich Text Editor**
- TipTap provides document formatting.
- StarterKit provides standard text editing functionality.
- Underline extension adds underline formatting.

## 4. Backend Architecture

The backend uses Laravel 12 and follows Laravel's MVC structure.

### Main Responsibilities

**Authentication**
- User login.
- Token generation using Sanctum.
- Authenticated user retrieval.
- Logout and token deletion.

**Document Management**
- Create documents.
- Retrieve owned and shared documents.
- Update document title and content.
- Delete documents.
- Validate user access before operations.

**Document Sharing**
- Share documents with registered users.
- Assign Viewer or Editor permissions.
- Update sharing permissions.
- Revoke access.

**Attachment Management**
- Upload TXT and Markdown files.
- Store attachment metadata in MySQL.
- Store files in private local storage.
- Download attachments through authenticated API endpoints.
- Delete attachments.

## 5. Database Design

### Users

Stores user authentication and profile information.

| Field | Description |
|---|---|
| id | Primary key |
| name | User name |
| email | Unique email |
| password | Hashed password |

### Documents

Stores document details and content.

| Field | Description |
|---|---|
| id | Primary key |
| user_id | Document owner |
| title | Document title |
| content | Rich text HTML content |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

### Document Shares

Stores document-sharing relationships.

| Field | Description |
|---|---|
| id | Primary key |
| document_id | Shared document |
| user_id | User receiving access |
| permission | Viewer or Editor |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

A unique constraint prevents duplicate sharing records for the same document and user.

### Document Attachments

Stores uploaded attachment metadata.

| Field | Description |
|---|---|
| id | Primary key |
| document_id | Related document |
| user_id | Uploading user |
| original_name | Original filename |
| file_path | Stored file path |
| mime_type | File MIME type |
| file_size | File size |
| created_at | Upload timestamp |
| updated_at | Last update timestamp |

## 6. Authentication and Authorization Flow

1. User submits login credentials from React.
2. React sends a request to Laravel `/api/login`.
3. Laravel validates credentials.
4. Sanctum generates an API token.
5. React stores the token and attaches it to subsequent API requests.
6. Laravel validates the token through `auth:sanctum`.
7. Controllers check document ownership or sharing permissions before allowing access.

## 7. Permission Matrix

| Operation | Owner | Editor | Viewer |
|---|---|---|---|
| View document | Yes | Yes | Yes |
| Edit document | Yes | Yes | No |
| Share document | Yes | No | No |
| Change permissions | Yes | No | No |
| Remove shared access | Yes | No | No |
| Upload attachment | Yes | Yes | No |
| Download attachment | Yes | Yes | Yes |
| Delete attachment | Yes | Yes | No |

## 8. Attachment Storage

Uploaded files are stored using Laravel's storage system.

The database stores attachment metadata and the relative storage path.

Files are downloaded through authenticated controller endpoints instead of exposing private storage directly.

## 9. Security Considerations

- API routes use Sanctum authentication.
- Passwords are stored as hashes.
- Backend validates document access.
- Viewer users cannot update document content.
- Sharing management is restricted to document owners.
- Attachment uploads validate file types and file sizes.
- Uploaded files are accessed through authorized download routes.
- Production deployment should use HTTPS and secure environment configuration.

## 10. Future Improvements

- Real-time collaborative editing.
- Automatic document saving.
- Document version history.
- Richer file format support.
- Email invitations.
- Advanced search and filtering.
- More comprehensive automated testing.