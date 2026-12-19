using VaultRAG.Application.Common.Messaging;
using VaultRAG.Application.Common.Results;

namespace VaultRAG.ArchitectureTests.Fixtures;

// Deliberately not sealed: proves the "handlers are sealed" rule can fail.
public class LeakyHandler : IQueryHandler<LeakyQuery, string>
{
    public Task<Result<string>> HandleAsync(
        LeakyQuery query,
        CancellationToken cancellationToken) =>
        Task.FromResult(Result<string>.Ok("leaky"));
}