using VaultRAG.ArchitectureTests.Fixtures.Application;

namespace VaultRAG.ArchitectureTests.Fixtures.Domain;

// Deliberately depends on the "application" fixture: proves the layer rule can fail.
public sealed class LeakyDomainType
{
    public LeakyApplicationType? Dependency { get; set; }
}