# Concept Notes (Sections 7 & 12 of the brief)

## MVC / Web API
- **Model**: data classes (`Record`, `User`). **Controller**: C# classes handling HTTP requests + business logic (`RecordsController`). **View**: in a Web API the "view" is JSON consumed by AngularJS.
- Web API pattern = RESTful: GET (read), POST (create), PUT (update), DELETE (remove), with status codes (200, 201, 204, 400, 401, 403, 404, 500).

## ADO.NET
| Class | Purpose |
|---|---|
| `SqlConnection` | Opens the connection (string from `appsettings.json`) |
| `SqlCommand` | Runs SQL / stored procedures (`ExecuteReader`, `ExecuteScalar`, `ExecuteNonQuery`) |
| `SqlDataReader` | Forward-only, read-only, connected |
| `SqlDataAdapter` + `DataSet` | Disconnected: `Fill()` loads data into memory, connection closes |
- **Parameterized queries** (`@Id`, `cmd.Parameters.AddWithValue`) stop SQL injection because input is data, never SQL text.
- No ORM: you write the SQL and mapping yourself; all of it lives in the repository (DAL).

## Database design
- **ER diagram**: entities, attributes, relationships. **Normalization**: remove redundancy (1NF atomic values, 2NF no partial dependency, 3NF no transitive dependency). **Joins**: INNER, LEFT, RIGHT, FULL combine tables. **Subquery**: a query inside another query.
- **SSMS**: connect to server, run queries, design tables, view diagrams.

## Unit & regression testing
- Unit test = one method/class in isolation. **AAA**: Arrange, Act, Assert.
- **Moq** replaces the repository so tests never touch SQL Server (fast, repeatable).
- **Regression testing** = re-run the whole suite after every change to confirm old behaviour still works. Write tests before deployment.
- Frontend: **Jasmine** (describe/it/expect), **Karma** (runs tests in a browser), **$httpBackend** (fake HTTP responses).

## Security
- **JWT**: signed token (header.payload.signature) holding claims (id, email, role). Client sends `Authorization: Bearer <token>`; server validates signature, issuer, audience, expiry.
- **Passwords** are never stored plain: PBKDF2 + random salt (`PasswordHasher`).
- **Role-based authorization**: Student = read, Teacher = CRUD.

## OOP in MVC
- Encapsulation (repository hides SQL), abstraction (`IRecordRepository`), polymorphism (Moq/real repo behind same interface), dependency injection + single responsibility (controller doesn't know about SQL).

## Likely viva questions
1. Why use Moq? -> isolate controller from DB.
2. Why `SqlDataReader` vs `DataSet`? -> connected/forward-only vs disconnected/in-memory.
3. How is SQL injection prevented? -> parameterized queries.
4. Where is the JWT stored/sent? -> localStorage, added by an `$http` interceptor.
5. How do you stop a Student calling DELETE via Postman? -> server-side `[Authorize(Roles="Teacher")]` (UI hiding alone isn't security).
