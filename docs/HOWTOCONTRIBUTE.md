# How to Contribute

Thank you for wanting to contribute! Here’s how to make sure your contributions are effective and consistent.

## Prerequisites
- Node.js
- Express
- PostegreSQL
- Git

## Local Installation
1. Clone the repository:
```bash
git clone <URL>
cd project
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

## Git Workflow

1. Create a branch for your feature or fix:
```bash
git checkout -b feature/my-feature
```

2. Make your changes and commit:
```bash
git add .
git commit -m "feat(): add feature X"
```

3. Push your branch and open a pull request:
```bash
git push origin feature/my-feature
```

## Coding Standards
- Follow the project style (prettier)
- Write clear comments
- Add tests when necessary

## Tests

1. Run unit tests:
```bash
npm test
```

2. Add tests for your changes

## Review and Merge

- A PR must be approved by at least one maintainer
