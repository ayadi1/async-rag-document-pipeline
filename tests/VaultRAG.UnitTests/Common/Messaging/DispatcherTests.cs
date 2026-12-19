using FluentValidation;

using Microsoft.Extensions.DependencyInjection;

using Shouldly;

using VaultRAG.Application.Common.Messaging;
using VaultRAG.Application.Common.Results;

namespace VaultRAG.UnitTests.Common.Messaging;

public sealed class DispatcherTests
{
    [Fact]
    public async Task QueryAsync_WithValidQuery_ReturnsHandlerResult()
    {
        var dispatcher = BuildDispatcher();
        var query = new EchoQuery("hello");

        var result = await dispatcher.QueryAsync<EchoQuery, string>(
            query,
            TestContext.Current.CancellationToken);

        result.IsSuccess.ShouldBeTrue();
        result.Value.ShouldBe("hello");
    }

    [Fact]
    public async Task QueryAsync_WithInvalidQuery_ReturnsValidationError()
    {
        var dispatcher = BuildDispatcher();
        var query = new EchoQuery(string.Empty);

        var result = await dispatcher.QueryAsync<EchoQuery, string>(
            query,
            TestContext.Current.CancellationToken);

        result.IsSuccess.ShouldBeFalse();
        result.Error.ShouldNotBeNull();
        result.Error.Type.ShouldBe(ErrorType.Validation);
        result.Error.ValidationErrors.ShouldNotBeNull();
        result.Error.ValidationErrors.ShouldContainKey("Value");
    }

    [Fact]
    public async Task SendAsync_Command_ReturnsHandlerResult()
    {
        var dispatcher = BuildDispatcher();

        var result = await dispatcher.SendAsync(
            new EchoCommand("done"),
            TestContext.Current.CancellationToken);

        result.IsSuccess.ShouldBeTrue();
    }

    [Fact]
    public async Task SendAsync_CommandWithResponse_ReturnsHandlerResult()
    {
        var dispatcher = BuildDispatcher();

        var result = await dispatcher.SendAsync<EchoResultCommand, string>(
            new EchoResultCommand("created"),
            TestContext.Current.CancellationToken);

        result.IsSuccess.ShouldBeTrue();
        result.Value.ShouldBe("created");
    }

    private static IDispatcher BuildDispatcher()
    {
        var services = new ServiceCollection();
        services.AddSingleton<IQueryHandler<EchoQuery, string>, EchoQueryHandler>();
        services.AddSingleton<ICommandHandler<EchoCommand>, EchoCommandHandler>();
        services.AddSingleton<ICommandHandler<EchoResultCommand, string>, EchoResultCommandHandler>();
        services.AddScoped<IValidator<EchoQuery>, EchoQueryValidator>();
        services.AddSingleton<IDispatcher, Dispatcher>();

        return services.BuildServiceProvider().GetRequiredService<IDispatcher>();
    }

    private sealed record EchoQuery(string Value) : IQuery<string>;

    private sealed class EchoQueryHandler : IQueryHandler<EchoQuery, string>
    {
        public Task<Result<string>> HandleAsync(
            EchoQuery query,
            CancellationToken cancellationToken) =>
            Task.FromResult(Result<string>.Ok(query.Value));
    }

    private sealed class EchoQueryValidator : AbstractValidator<EchoQuery>
    {
        public EchoQueryValidator() => RuleFor(query => query.Value).NotEmpty();
    }

    private sealed record EchoCommand(string Value) : ICommand;

    private sealed class EchoCommandHandler : ICommandHandler<EchoCommand>
    {
        public Task<Result> HandleAsync(
            EchoCommand command,
            CancellationToken cancellationToken) =>
            Task.FromResult(Result.Ok());
    }

    private sealed record EchoResultCommand(string Value) : ICommand<string>;

    private sealed class EchoResultCommandHandler : ICommandHandler<EchoResultCommand, string>
    {
        public Task<Result<string>> HandleAsync(
            EchoResultCommand command,
            CancellationToken cancellationToken) =>
            Task.FromResult(Result<string>.Ok(command.Value));
    }
}