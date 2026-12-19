using VaultRAG.Application.Common.Messaging;

namespace VaultRAG.Application.Features.Users.GetCurrentUser;

public sealed record GetCurrentUserQuery(
    string? Subject,
    string? Email,
    string? Name,
    IReadOnlyList<string> Roles) : IQuery<CurrentUserResponse>;