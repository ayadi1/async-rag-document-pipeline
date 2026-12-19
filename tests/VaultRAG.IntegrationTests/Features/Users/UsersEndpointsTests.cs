using System.Net;

using Microsoft.AspNetCore.Mvc.Testing;

using Shouldly;

using Xunit;

namespace VaultRAG.IntegrationTests.Features.Users;

public sealed class UsersEndpointsTests(ApiFactory factory)
    : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task GetMe_WithoutToken_ReturnsUnauthorized()
    {
        using var client = factory.CreateClient(
            new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        var response = await client.GetAsync(
            new Uri("/api/users/me", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }
}