using ArchUnitNET.Domain;
using ArchUnitNET.Fluent;
using ArchUnitNET.Loader;
using ArchUnitNET.xUnitV3;

using Shouldly;

using Xunit;

using Assembly = System.Reflection.Assembly;

namespace VaultRAG.ArchitectureTests;

// These tests exist to prove the architecture rules are not vacuous: each one
// feeds a deliberately broken fixture to a rule and asserts that it fails.
public sealed class BoundaryProofTests
{
    private static readonly Architecture FixtureArchitecture = new ArchLoader()
        .LoadAssemblies(Assembly.GetExecutingAssembly())
        .Build();

    [Fact]
    public void Sealed_Handler_Rule_Rejects_Unsealed_Fixture()
    {
        IArchRule rule = ArchRuleDefinition.Classes()
            .That().ResideInNamespaceMatching("^VaultRAG\\.ArchitectureTests\\.Fixtures$")
            .And().HaveNameEndingWith("Handler")
            .Should().BeSealed();

        Should.Throw<FailedArchRuleException>(() => rule.Check(FixtureArchitecture));
    }

    [Fact]
    public void Layer_Rule_Rejects_A_Domain_To_Application_Dependency()
    {
        IArchRule rule = ArchRuleDefinition.Types()
            .That().ResideInNamespaceMatching("^VaultRAG\\.ArchitectureTests\\.Fixtures\\.Domain")
            .Should().NotDependOnAny(
                ArchRuleDefinition.Types()
                    .That().ResideInNamespaceMatching(
                        "^VaultRAG\\.ArchitectureTests\\.Fixtures\\.Application"));

        Should.Throw<FailedArchRuleException>(() => rule.Check(FixtureArchitecture));
    }
}