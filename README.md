# Todo Component

![Todo Screenshot](todo.png)

This repository contains a standalone component that was originally developed as part of a larger application with multiple projects. Only the most relevant files have been included here to focus on the core functionality.

## Project Overview

This component is designed to manage and display todo items. It was extracted from a more extensive codebase, so some architectural decisions reflect its origins in a multi-project environment.

## Database Schema and Prisma Integration

The database schema for this component was created using [Prisma](https://www.prisma.io/). The workflow included:

- Designing the schema in the Prisma format.
- Creating the database tables based on the schema.
- Seeding the database with initial data.
- Generating and packaging the Prisma client.

The generated Prisma client is intended to be installed and used within the main application, allowing seamless database access and type-safe queries.

## Included Files

- `architecture.json`: Architectural details and decisions.
- `page.tsx`: Main UI component for displaying and managing todos. This represents where I was at around 1 hour. I did not take a screenshot at this point so the screenshot above is after I improved upon it a bit more.
- `page-1hourPlus.tsx`: As it seemed weird to have a screenshot without the corresponding code, this is the latest version that is closer to a real robust feature.
- `seed_todos.js`: Script for seeding the database with initial todo items.
- `todo_schema.txt`: The Prisma schema used for database modeling.
