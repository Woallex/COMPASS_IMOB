# Compass Imob API

## About the Project

**Compass Imob** is a robust REST API for an internal real estate management system. It's designed to be used by brokers and users to register, manage, and negotiate properties for sale or rent. The API includes authentication, authorization, and complete business logic for all required modules.

## Features

-   **Authentication**: Secure JWT-based authentication (login with email and password).
-   **User Management**: Full CRUD for Users and Brokers with status control.
-   **Property Management**: Full CRUD for Properties.
-   **Proposal System**: Create, list, update, approve, and reject proposals with specific business rules.
-   **AI-Powered Search**: Feature to get property recommendations based on user prompts.
-   **Database Seeding**: Automatic script to populate the database with a default broker.
-   **API Documentation**: Interactive documentation available via Swagger.
-   **Unit & E2E Testing**: Quality assurance with Jest and Supertest.

## Tech Stack

This project was built with the following technologies:

-   **[NestJS](https://nestjs.com/)**: A progressive Node.js framework.
-   **[TypeScript](https://www.typescriptlang.org/)**: A statically typed superset of JavaScript.
-   **[Prisma](https://www.prisma.io/)**: Next-generation ORM for Node.js and TypeScript.
-   **[MySQL](https://www.mysql.com/)**: The relational database for this project.
-   **[Jest](https://jestjs.io/)**: JavaScript Testing Framework.
-   **[Swagger](https://swagger.io/)**: API documentation.

## Getting Started

Follow the instructions below to set up and run the project from scratch.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18.x or higher)
-   [NPM](https://www.npmjs.com/)
-   A running instance of MySQL and a client tool like [MySQL Workbench](https://www.mysql.com/products/workbench/) or [DBeaver](https://dbeaver.io/).

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Woallex/ANMAR25_D02_COMPASSIMOB.git ANMAR25_D02_COMPASSIMOB
    cd ANMAR25_D02_COMPASSIMOB
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    -   Copy the example environment file:
        ```bash
        cp .env.example .env
        ```
    -   Open the `.env` file and fill in your secrets. The structure should be as follows:

        ```env
        # Database Connection
        # Use your USER and PASSWORD of your MYSQL client
        DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/compass_imob?schema=public"

        # JWT Authentication
        JWT_SECRET=your_jwt_secret

        # AI Service (Google Gemini)
        GEMINI_API_KEY=gemini_key

        # Default Broker for Seeding
        DEFAULT_BROKER_NAME=BROKER
        DEFAULT_BROKER_EMAIL=BROKER@example.com
        DEFAULT_BROKER_PASSWORD=your_password
        ```

4.  **Create the Database:**
    -   Before running the migrations, ensure the database you named in the `DATABASE_URL` (`compass_imob`) exists. In your MySQL client, run:
        ```sql
        CREATE DATABASE compass_imob;
        ```

5.  **Run database migrations:**
    -   This command will connect to your database and build all the tables.
        ```bash
        npx prisma migrate dev
        ```

6.  **Seed the database:**
    -   This command will execute the seed script to create the default broker.
        ```bash
        npx prisma db seed
        ```

### Running the Application

```bash
# Development mode (with hot-reload)
npm run start:dev
```

The application will be running at `http://localhost:3000`.

## Running Tests

To ensure the quality of the API, run the following commands:

```bash
# Run unit tests
npm run test

# Run e2e (end-to-end) tests
npm run test:e2e
```

## API Documentation

The API documentation was generated with Swagger and is available at:

**`http://localhost:3000/api`**

When you access this route, you will find an interactive UI to view and test all available endpoints.

## Team

-   Pedro William
-   Alex Pereira
-   Caio Kirst
-   Ana Clara
-   Hugo Costa

