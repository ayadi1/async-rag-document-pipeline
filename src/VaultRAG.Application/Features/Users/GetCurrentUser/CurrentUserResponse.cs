namespace VaultRAG.Application.Features.Users.GetCurrentUser;

public sealed record CurrentUserResponse(
    string Id,
    string? Email,
    string? Name,
    IReadOnlyList<string> Roles);