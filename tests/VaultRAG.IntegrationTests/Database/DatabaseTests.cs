using Npgsql;

using Shouldly;

using Xunit;

namespace VaultRAG.IntegrationTests.Database;

[Collection(PostgreSqlCollectionDefinition.Name)]
public sealed class DatabaseTests(PostgreSqlFixture fixture)
{
    [Fact]
    public async Task Container_Should_Accept_Queries()
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);

        await using var command = new NpgsqlCommand("SELECT 1", connection);
        var result = await command.ExecuteScalarAsync(TestContext.Current.CancellationToken);

        result.ShouldBe(1);
    }
}