# ReadQuest

A personal reading tracker and library manager that helps readers organize their books, monitor reading progress, and stay on track with their reading goals.

![UI Showcase](public/ui-showcase.avif)

## Features

- **Reading Progress:** Track pages read, completion rates, and ongoing books.
- **Dashboard & Insights:** View library statistics and monitor reading goals.
- **Activity & Quotes:** Record reading updates and save favorite book quotes.
- **Library Management:** Organize books by reading status and quickly find titles.
- **Responsive Interface:** Enjoy a clean dark and light theme across desktop and mobile devices.

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **Package Manager:** pnpm
- **Development & Deployment:** Docker, VS Code Dev Containers

## Getting Started

### Prerequisites

Install the following tools:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/) (for local development)
- [Docker](https://www.docker.com/) (for local production) (optional)
- [VS Code](https://code.visualstudio.com/) with the Dev Containers extension (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/dhaboav/ReadQuest.git
cd ReadQuest
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Update the database credentials in `.env.local` according to your environment:

- **Local development:** Use `localhost` as the database host.
- **Dev Container:** Use `db` as the database host.
- **Docker production:** Use `bookshelf-db` as the database host.

### 3. Customize Settings (Optional)

- **Reading Goal:** Set `target_goal` in `.env.local`.
- **Dashboard Quote:** Edit the quote in the `QuotesCard` component.

### 4. Run the Application

#### Option A: VS Code Dev Containers

1. Open the project in VS Code.
2. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`).
3. Select **Dev Containers: Reopen in Container**.
4. Start the development server:

    ```bash
    pnpm dev
    ```

#### Option B: Local Development

1. Install dependencies:

    ```bash
    pnpm install
    ```

2. Ensure PostgreSQL is running and configured in `.env.local`.
3. Start the development server:

    ```bash
    pnpm dev
    ```

#### Option C: Local Production Deployment

Build and start the production environment:

```bash
docker compose up --build
```

For subsequent runs without rebuilding:

```bash
docker compose up
```

Ensure `POSTGRES_HOST` matches the database container's service name (`bookshelf-db`).

## License

Released under the [MIT License](LICENSE).