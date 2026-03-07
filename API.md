# Hestia Admin API Documentation

This document provides details on the API endpoints available for the Hestia Admin project.

## Base URL

The API is served from the same domain as the application. All endpoint paths are relative to the root URL.

## Authentication

Endpoints that require authentication are marked as "Protected". These endpoints require the user to be logged in as an administrator. The admin dashboard handles authentication automatically. For direct API calls, a valid session cookie is required.

## Endpoints

### Events

#### `GET /api/events`

-   **Description:** Retrieves a list of all events.
-   **Method:** `GET`
-   **Protected:** No
-   **Response:**
    -   `200 OK`: Returns a JSON array of event objects.
    -   `500 Internal Server Error`: If there's an error fetching the events.

**Example Response (`200 OK`):**

```json
[
  {
    "_id": "60d0fe4f5311236168a109ca",
    "slug": "event-slug-1",
    "title": "Event Title 1",
    "tagline": "A great event",
    "description": "Full description of the event.",
    "image": "image_url",
    "date": "2026-10-20",
    "time": "10:00 AM",
    "venue": "Main Auditorium",
    "regFee": "Free",
    "prizePool": "$1000",
    "registrationLink": "registration_url",
    "instagram": "instagram_url",
    "coordinators": [
      {
        "name": "John Doe",
        "phone": "1234567890"
      }
    ],
    "category": "TECHNICAL",
    "createdAt": "2026-03-08T10:00:00.000Z",
    "updatedAt": "2026-03-08T10:00:00.000Z"
  }
]
```

---

#### `POST /api/events`

-   **Description:** Creates a new event.
-   **Method:** `POST`
-   **Protected:** Yes
-   **Request Body:** A JSON object representing the new event. The `slug` must be unique.

**Example Request Body:**

```json
{
  "slug": "new-event",
  "title": "New Awesome Event",
  "description": "This is a brand new event.",
  "image": "path/to/image.jpg",
  "date": "2026-12-01",
  "category": "GAMING"
}
```

-   **Response:**
    -   `201 Created`: Returns the created event object.
    -   `400 Bad Request`: If validation fails (e.g., missing required fields).
    -   `401 Unauthorized`: If the user is not authenticated.
    -   `409 Conflict`: If an event with the same `slug` already exists.
    -   `500 Internal Server Error`: If there's a server-side error.

---

#### `GET /api/events/{slug}`

-   **Description:** Retrieves a single event by its slug.
-   **Method:** `GET`
-   **Protected:** No
-   **URL Parameters:**
    -   `slug` (string, required): The URL-friendly slug of the event.
-   **Response:**
    -   `200 OK`: Returns the event object.
    -   `400 Bad Request`: If the slug is invalid.
    -   `404 Not Found`: If no event with the given slug is found.
    -   `500 Internal Server Error`: If there's a server-side error.

---

#### `PUT /api/events/{id}` or `PATCH /api/events/{id}`

-   **Description:** Updates an existing event by its ID.
-   **Method:** `PUT` or `PATCH`
-   **Protected:** Yes
-   **URL Parameters:**
    -   `id` (string, required): The MongoDB ObjectId of the event.
-   **Request Body:** A JSON object containing the fields to update.

**Example Request Body:**

```json
{
  "title": "Updated Event Title",
  "venue": "New Venue"
}
```

-   **Response:**
    -   `200 OK`: Returns the updated event object.
    -   `400 Bad Request`: If validation fails or the ID is invalid.
    -   `401 Unauthorized`: If the user is not authenticated.
    -   `404 Not Found`: If no event with the given ID is found.
    -   `500 Internal Server Error`: If there's a server-side error.

---

#### `DELETE /api/events/{id}`

-   **Description:** Deletes an event by its ID.
-   **Method:** `DELETE`
-   **Protected:** Yes
-   **URL Parameters:**
    -   `id` (string, required): The MongoDB ObjectId of the event.
-   **Response:**
    -   `200 OK`: Returns a success message with the ID of the deleted event.
    -   `400 Bad Request`: If the ID is invalid.
    -   `401 Unauthorized`: If the user is not authenticated.
    -   `404 Not Found`: If no event with the given ID is found.
    -   `500 Internal Server Error`: If there's a server-side error.

**Example Response (`200 OK`):**

```json
{
  "success": true,
  "id": "60d0fe4f5311236168a109ca"
}
```
