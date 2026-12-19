using VaultRAG.Application.Common.Messaging;
using VaultRAG.Application.Common.Results;

namespace VaultRAG.Application.Features.Users.GetCurrentUser;

public sealed class GetCurrentUserHandler
    : IQueryHandler<GetCurrentUserQuery, CurrentUserResponse>
{
    public Task<Result<CurrentUserResponse>> HandleAsync(
        GetCurrentUserQuery query,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);

        if (string.IsNullOrWhiteSpace(query.Subject))
        {
            return Task.FromResult(
                Result<CurrentUserResponse>.Fail(
                    Error.Forbidden("The access token has no subject claim.")));
        }

        var response = new CurrentUserResponse(query.Subject, query.Email, query.Name, query.Roles);
        return Task.FromResult(Result<CurrentUserResponse>.Ok(response));
    }
}