# Admin Panel

Admin panel for managing website content using the backend APIs.

## Features

- **Authentication**: Login with email and password
- **Dashboard**: Overview of all content sections
- **Home Management**: Manage hero, about, video, services, fun facts, clients, and parallax sections
- **About Management**: Manage about page content including team, awards, approach sections
- **Portfolio Management**: Manage portfolio projects and recent work section
- **Services Management**: Manage service content items
- **Admin Users Management**: Manage admin users

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env.local` file with:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Navigate to `/login` to log in with your admin credentials
2. After logging in, you'll be redirected to the dashboard
3. Use the sidebar to navigate between different content management sections
4. Make changes and click "Save Changes" to update the content

## Tech Stack

- Next.js 16
- React 19
- shadcn/ui components
- Tailwind CSS
- Axios for API calls
- React Hook Form for form management
