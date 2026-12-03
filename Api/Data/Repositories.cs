using Api.Models;
using Microsoft.Data.SqlClient;
using System.Data;

namespace Api.Data;

public interface IRecordRepository
{
    Task<IEnumerable<Record>> GetAllAsync();
    Task<Record?> GetByIdAsync(int id);
    Task<int> CreateAsync(Record record);
    Task<bool> UpdateAsync(Record record);
    Task<bool> DeleteAsync(int id);
}

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<int> CreateAsync(User user);
}

/// <summary>Raw ADO.NET data access (no ORM). All queries are parameterized.</summary>
public class RecordRepository : IRecordRepository
{
    private readonly string _cs;

    public RecordRepository(IConfiguration config)
    {
        _cs = config.GetConnectionString("DefaultConnection")
              ?? throw new InvalidOperationException("Missing DefaultConnection.");
    }

    private static Record Map(SqlDataReader r) => new()
    {
        Id = r.GetInt32(r.GetOrdinal("Id")),
        Title = r.GetString(r.GetOrdinal("Title")),
        Description = r.IsDBNull(r.GetOrdinal("Description")) ? null : r.GetString(r.GetOrdinal("Description")),
        CreatedAt = r.GetDateTime(r.GetOrdinal("CreatedAt"))
    };

    public async Task<IEnumerable<Record>> GetAllAsync()
    {
        var list = new List<Record>();
        using var conn = new SqlConnection(_cs);
        using var cmd = new SqlCommand("SELECT Id, Title, Description, CreatedAt FROM Records ORDER BY Id", conn);
        await conn.OpenAsync();
        using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync()) list.Add(Map(reader));
        return list;
    }

    /// <summary>Disconnected example: SqlDataAdapter + DataSet.</summary>
    public DataTable GetAllDisconnected()
    {
        using var conn = new SqlConnection(_cs);
        using var adapter = new SqlDataAdapter("SELECT Id, Title, Description, CreatedAt FROM Records", conn);
        var ds = new DataSet();
        adapter.Fill(ds, "Records");
        return ds.Tables["Records"]!;
    }

    public async Task<Record?> GetByIdAsync(int id)
    {
        using var conn = new SqlConnection(_cs);
        using var cmd = new SqlCommand("SELECT Id, Title, Description, CreatedAt FROM Records WHERE Id = @Id", conn);
        cmd.Parameters.AddWithValue("@Id", id);
        await conn.OpenAsync();
        using var reader = await cmd.ExecuteReaderAsync();
        return await reader.ReadAsync() ? Map(reader) : null;
    }

    public async Task<int> CreateAsync(Record record)
    {
        using var conn = new SqlConnection(_cs);
        using var cmd = new SqlCommand(
            "INSERT INTO Records (Title, Description) OUTPUT INSERTED.Id VALUES (@Title, @Description)", conn);
        cmd.Parameters.AddWithValue("@Title", record.Title);
        cmd.Parameters.AddWithValue("@Description", (object?)record.Description ?? DBNull.Value);
        await conn.OpenAsync();
        return (int)(await cmd.ExecuteScalarAsync())!;
    }

    public async Task<bool> UpdateAsync(Record record)
    {
        using var conn = new SqlConnection(_cs);
        using var cmd = new SqlCommand(
            "UPDATE Records SET Title = @Title, Description = @Description WHERE Id = @Id", conn);
        cmd.Parameters.AddWithValue("@Id", record.Id);
        cmd.Parameters.AddWithValue("@Title", record.Title);
        cmd.Parameters.AddWithValue("@Description", (object?)record.Description ?? DBNull.Value);
        await conn.OpenAsync();
        return await cmd.ExecuteNonQueryAsync() > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        using var conn = new SqlConnection(_cs);
        using var cmd = new SqlCommand("DELETE FROM Records WHERE Id = @Id", conn);
        cmd.Parameters.AddWithValue("@Id", id);
        await conn.OpenAsync();
        return await cmd.ExecuteNonQueryAsync() > 0;
    }
}

public class UserRepository : IUserRepository
{
    private readonly string _cs;

    public UserRepository(IConfiguration config)
    {
        _cs = config.GetConnectionString("DefaultConnection")
              ?? throw new InvalidOperationException("Missing DefaultConnection.");
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        using var conn = new SqlConnection(_cs);
        using var cmd = new SqlCommand(
            "SELECT Id, Name, Dob, Designation, Email, PasswordHash FROM Users WHERE Email = @Email", conn);
        cmd.Parameters.AddWithValue("@Email", email);
        await conn.OpenAsync();
        using var r = await cmd.ExecuteReaderAsync();
        if (!await r.ReadAsync()) return null;
        return new User
        {
            Id = r.GetInt32(0), Name = r.GetString(1), Dob = r.GetDateTime(2),
            Designation = r.GetString(3), Email = r.GetString(4), PasswordHash = r.GetString(5)
        };
    }

    public async Task<int> CreateAsync(User user)
    {
        using var conn = new SqlConnection(_cs);
        using var cmd = new SqlCommand(
            @"INSERT INTO Users (Name, Dob, Designation, Email, PasswordHash)
              OUTPUT INSERTED.Id VALUES (@Name, @Dob, @Designation, @Email, @PasswordHash)", conn);
        cmd.Parameters.AddWithValue("@Name", user.Name);
        cmd.Parameters.AddWithValue("@Dob", user.Dob);
        cmd.Parameters.AddWithValue("@Designation", user.Designation);
        cmd.Parameters.AddWithValue("@Email", user.Email);
        cmd.Parameters.AddWithValue("@PasswordHash", user.PasswordHash);
        await conn.OpenAsync();
        return (int)(await cmd.ExecuteScalarAsync())!;
    }
}
