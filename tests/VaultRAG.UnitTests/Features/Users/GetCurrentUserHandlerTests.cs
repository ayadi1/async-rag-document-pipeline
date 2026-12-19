using Shouldly;

using VaultRAG.Application.Common.Results;
using VaultRAG.Application.Features.Users.GetCurrentUser;

namespace VaultRAG.UnitTests.Features.Users;

public sealed class GetCurrentUserHandlerTests
{
    [Fact]
    public async Task HandleAsync_WithSubject_ReturnsUser()
    {
        var handler = new GetCurrentUserHandler();
        var query = new GetCurrentUserQuery(
            "user-1",
            "ada@example.com",
            "Ada",
            ["admin", "reader"]);

        var result = await handler.HandleAsync(query, TestContext.Current.CancellationToken);

        result.IsSuccess.ShouldBeTrue();
        result.Value.Id.ShouldBe("user-1");
        result.Value.Email.ShouldBe("ada@example.com");
        result.Value.Name.ShouldBe("Ada");
        result.Value.Roles.ShouldBe(["admin", "reader"]);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public async Task HandleAsync_WithoutSubject_ReturnsForbidden(string? subject)
    {
        var handler = new GetCurrentUserHandler();
        var query = new GetCurrentUserQuery(subject, null, null, []);

        var result = await handler.HandleAsync(query, TestContext.Current.CancellationToken);

        result.IsSuccess.ShouldBeFalse();
        result.Error.ShouldNotBeNull();
        result.Error.Type.ShouldBe(ErrorType.Forbidden);
        result.Error.Code.ShouldBe("forbidden");
    }
}