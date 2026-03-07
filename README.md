# Hestia Admin

This is the admin dashboard and API backend for **Hestia**, a techno cultural fest. This Next.js application provides a secure and intuitive interface for managing event details, which are then consumed by a separate public-facing website or mobile app.

## Features

-   **Secure Authentication:** Admin access is protected by a username and password.
-   **Event Management:** A full CRUD (Create, Read, Update, Delete) interface for managing tech fest events.
-   **Centralized API:** A RESTful API to serve event data to other applications.
-   **Image Uploads:** Supports uploading event images to Cloudinary.
-   **Responsive Design:** The admin dashboard is designed to work on various screen sizes.

## Technologies Used

-   **Framework:** [Next.js](https://nextjs.org/) (App Router)
-   **Database:** [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
-   **Authentication:** [NextAuth.js](https://next-auth.js.org/)
-   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
-   **Image Handling:** [Cloudinary](https://cloudinary.com/)
-   **Deployment:** [Vercel](https://vercel.com/)

## Getting Started

To get the project running locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd hestia-admin
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env.local` file in the root of the project and add the required variables (see the Environment Variables section below).

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Variables

Create a `.env.local` file and add the following variables. These are essential for authentication, database connection, and image uploads.

```bash
# NextAuth.js secret for JWT signing
NEXTAUTH_SECRET=generate_a_secret_string

# MongoDB connection string
MONGODB_URI=your_mongodb_connection_string

# Admin credentials for dashboard login
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_admin_password

# Cloudinary credentials for image uploads
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
```

**Note:** The Cloudinary upload preset must be configured to allow unsigned uploads.

## API Documentation

The API endpoints for managing events are documented in a separate file. This includes details on request/response formats and examples.

[**View API Documentation (API.md)**](./API.md)

## Deploy on Vercel

The easiest way to deploy this Next.js app is to use the [Vercel Platform](https://vercel.com/new).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
