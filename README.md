# ADO.NET Full-Stack App (ASP.NET Core Web API + AngularJS)

## Layout
- `Api/` – Web API (ADO.NET repositories, JWT auth, role-based authorization) + AngularJS client in `wwwroot/`
- `Api.Tests/` – xUnit + Moq backend tests
- `Api/frontend-tests/` – Jasmine specs (run by Karma)
- `Api/Database/schema.sql` – run in SSMS first

## Run
1. Open SSMS, run `Api/Database/schema.sql`.
2. Edit `Api/appsettings.json` connection string and JWT key.
3. Visual Studio: open `Api/Api.csproj` -> run with IIS Express (or `dotnet run`). The AngularJS UI is served at `/`.

## Backend tests
    cd Api.Tests
    dotnet test

## Frontend tests
    cd Api
    npm install
    npm test

## Roles
- Student: read only. Teacher: Create / Read / Update / Delete.
- Enforced on the server with `[Authorize(Roles = "Teacher")]` and mirrored in the UI with `ng-if`.
