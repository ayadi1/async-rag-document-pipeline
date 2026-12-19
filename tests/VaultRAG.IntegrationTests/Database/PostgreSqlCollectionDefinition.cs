using Xunit;

namespace VaultRAG.IntegrationTests.Database;

[CollectionDefinition(Name)]
public sealed class PostgreSqlCollectionDefinition : ICollectionFixture<PostgreSqlFixture>
{
    public const string Name = "postgresql";
}