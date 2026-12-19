using System.Security.Claims;

using VaultRAG.Api.Common;
using VaultRAG.Application.Common.Messaging;
using VaultRAG.Application.Features.Users.GetCurrentUser;

namespace VaultRAG.Api.Features.Users;

public static class UsersEndpoints
{
    public static IEndpointRouteBuilder MapUsersEndpoints(this IEndpointRouteBuilder endpoints)
    {
        ArgumentNullException.ThrowIfNull(endpoints);

        var group = endpoints.MapGroup("/api/users").WithTags("Users").RequireAuthorization();

        group.MapGet("/me", GetCurrentUserAsync).WithName("GetCurrentUser");

        return endpoints;
    }

    private static async Task<IResult> GetCurrentUserAsync(
        ClaimsPrincipal user,
        IDispatcher dispatcher,
        CancellationToken cancellationToken)
    {
        var query = new GetCurrentUserQuery(
            user.FindFirstValue("sub"),
            user.FindFirstValue("email"),
            user.FindFirstValue("name"),
            user.FindAll("role").Select(claim => claim.Value).ToArray());

        var result = await dispatcher.QueryAsync<GetCurrentUserQuery, CurrentUserResponse>(query, cancellationToken);
        return result.ToHttpResult();
    }
}