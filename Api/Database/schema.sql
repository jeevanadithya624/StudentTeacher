USE SchoolDb;

-- Fix the dates on your two existing users
UPDATE Users SET Dob = '1985-06-15' WHERE Email = 'teacher@test.com';
UPDATE Users SET Dob = '2004-03-10' WHERE Email = 'student@test.com';

-- New users (passwords are pre-hashed, listed below the script)
INSERT INTO Users (Name, Dob, Designation, Email, PasswordHash) VALUES
('Priya Nair',  '1988-04-12', 'Teacher', 'priya@test.com',   '3VoEgRH1TfGZok1OUnKDOw==.Lgz8d78u0jppMRU9i4gNe8yGjIz3xb5/MIUYRdIWFmw='),
('Arjun Rao',   '2004-09-21', 'Student', 'arjun@test.com',   'wZ5bRzm+p0riDKZ/loJBtQ==.c37gxrGt2vTy2hyitivUEdfP1q3+CgFS7xfsKDCy+Ps='),
('Meena Iyer',  '1990-01-30', 'Teacher', 'meena@test.com',   '6IbnMiGxVzkvIuIHUyRt5A==.+5JO0hM4KTVdTw6JFlXcCPIpDbrXNiJQwh2AbUbSGl8='),
('Karthik S',   '2005-07-08', 'Student', 'karthik@test.com', 'jQo00FZn8H88GdyL0Q6CIA==.hVkmY0wg9xvcjFnhWszSaUASGZw+5++5MVpcDPBl64w=');

-- Sample records (skip the first two if Algebra and SQL are already there)
INSERT INTO Records (Title, Description) VALUES
('Physics', 'Mechanics and motion'),
('Chemistry', 'Organic basics'),
('English', 'Grammar and writing'),
('Data Structures', 'Arrays, lists and trees');

SELECT Id, Name, Dob, Designation, Email FROM Users;
SELECT * FROM Records;