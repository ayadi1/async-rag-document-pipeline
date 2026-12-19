using ArchUnitNET.Domain;
using ArchUnitNET.Fluent;
using ArchUnitNET.Loader;
using ArchUnitNET.xUnitV3;

using Shouldly;

using Xunit;

using Assembly = System.Reflection.Assembly;

namespace VaultRAG.ArchitectureTests;

public sealed class LayerDependencyTests
{
    private static readonly Assembly Domain = Assembly.Load("VaultRAG.Domain");
    private static readonly Assembly Application = Assembly.Load("VaultRAG.Application");
    private static readonly Assembly Infrastructure = Assembly.Load("VaultRAG.Infrastructure");
    private static readonly Assembly Api = Assembly.Load("VaultRAG.Api");
    private static readonly Assembly Worker = Assembly.Load("VaultRAG.Worker");

    private static readonly Architecture Architecture = new ArchLoader()
        .LoadAssemblies(Domain, Application, Infrastructure, Api, Worker)
        .Build();

    [Fact]
    public void Domain_Should_Not_Depend_On_Any_Other_Layer() =>
        ArchRuleDefinition.Types()
            .That().ResideInAssembly(Domain)
            .Should().NotDependOnAny(
                ArchRuleDefinition.Types().That().ResideInAssembly(Application)
                    .Or().ResideInAssembly(Infrastructure)
                    .Or().ResideInAssembly(Api)
                    .Or().ResideInAssembly(Worker))
            // The Domain project is intentionally empty until the first entity lands.
            .WithoutRequiringPositiveResults()
            .Check(Architecture);

    [Fact]
    public void Application_Should_Not_Depend_On_Infrastructure() =>
        ArchRuleDefinition.Types()
            .That().ResideInAssembly(Application)
            .Should().NotDependOnAny(
                ArchRuleDefinition.Types().That().ResideInAssembly(Infrastructure))
            .Check(Architecture);

    [Fact]
    public void Application_Should_Not_Depend_On_Api() =>
        ArchRuleDefinition.Types()
            .That().ResideInAssembly(Application)
            .Should().NotDependOnAny(ArchRuleDefinition.Types().That().ResideInAssembly(Api))
            .Check(Architecture);

    [Fact]
    public void Api_Should_Not_Depend_On_Domain_Directly() =>
        ArchRuleDefinition.Types()
            .That().ResideInAssembly(Api)
            .Should().NotDependOnAny(ArchRuleDefinition.Types().That().ResideInAssembly(Domain))
            .Check(Architecture);

    [Fact]
    public void Worker_Should_Not_Depend_On_Domain_Directly() =>
        ArchRuleDefinition.Types()
            .That().ResideInAssembly(Worker)
            .Should().NotDependOnAny(ArchRuleDefinition.Types().That().ResideInAssembly(Domain))
            .Check(Architecture);

    [Fact]
    public void Handlers_Should_Be_Sealed_Classes() =>
        ArchRuleDefinition.Classes()
            .That().HaveNameEndingWith("Handler")
            .Should().BeSealed()
            .Check(Architecture);

    [Fact]
    public void Handlers_Should_Live_In_Application_Features() =>
        ArchRuleDefinition.Classes()
            .That().HaveNameEndingWith("Handler")
            .Should().ResideInNamespaceMatching("^VaultRAG\\.Application\\.Features")
            .Check(Architecture);

    [Fact]
    public void Application_Project_Should_Not_Reference_AspNetCore()
    {
        var project = File.ReadAllText(FindRepositoryFile("src/VaultRAG.Application/VaultRAG.Application.csproj"));

        project.ShouldNotContain("Microsoft.AspNetCore");
    }

    [Fact]
    public void Domain_Project_Should_Not_Reference_Other_Projects()
    {
        var project = File.ReadAllText(FindRepositoryFile("src/VaultRAG.Domain/VaultRAG.Domain.csproj"));

        project.ShouldNotContain("ProjectReference");
    }

    private static string FindRepositoryFile(string relativePath)
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);

        while (directory is not null && !File.Exists(Path.Combine(directory.FullName, "VaultRAG.slnx")))
        {
            directory = directory.Parent;
        }

        directory.ShouldNotBeNull("The test must run inside the repository.");

        return Path.Combine(directory.FullName, relativePath);
    }
}