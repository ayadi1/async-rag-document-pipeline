using FluentValidation;

using Microsoft.Extensions.DependencyInjection;

using VaultRAG.Application.Common.Results;

namespace VaultRAG.Application.Common.Messaging;

public sealed class Dispatcher(IServiceProvider services) : IDispatcher
{
    public async Task<Result<TResponse>> QueryAsync<TQuery, TResponse>(
        TQuery query,
        CancellationToken cancellationToken)
        where TQuery : IQuery<TResponse>
    {
        ArgumentNullException.ThrowIfNull(query);

        var validationError = await ValidateAsync(query, cancellationToken);
        if (validationError is not null)
        {
            return Result<TResponse>.Fail(validationError);
        }

        var handler = services.GetRequiredService<IQueryHandler<TQuery, TResponse>>();
        return await handler.HandleAsync(query, cancellationToken);
    }

    public async Task<Result> SendAsync<TCommand>(
        TCommand command,
        CancellationToken cancellationToken)
        where TCommand : ICommand
    {
        ArgumentNullException.ThrowIfNull(command);

        var validationError = await ValidateAsync(command, cancellationToken);
        if (validationError is not null)
        {
            return Result.Fail(validationError);
        }

        var handler = services.GetRequiredService<ICommandHandler<TCommand>>();
        return await handler.HandleAsync(command, cancellationToken);
    }

    public async Task<Result<TResponse>> SendAsync<TCommand, TResponse>(
        TCommand command,
        CancellationToken cancellationToken)
        where TCommand : ICommand<TResponse>
    {
        ArgumentNullException.ThrowIfNull(command);

        var validationError = await ValidateAsync(command, cancellationToken);
        if (validationError is not null)
        {
            return Result<TResponse>.Fail(validationError);
        }

        var handler = services.GetRequiredService<ICommandHandler<TCommand, TResponse>>();
        return await handler.HandleAsync(command, cancellationToken);
    }

    private async Task<Error?> ValidateAsync<TRequest>(
        TRequest request,
        CancellationToken cancellationToken)
        where TRequest : notnull
    {
        var validators = services.GetServices<IValidator<TRequest>>().ToArray();
        if (validators.Length == 0)
        {
            return null;
        }

        var context = new ValidationContext<TRequest>(request);
        var results = await Task.WhenAll(
            validators.Select(validator => validator.ValidateAsync(context, cancellationToken)));

        var failures = results.SelectMany(result => result.Errors).ToArray();
        if (failures.Length == 0)
        {
            return null;
        }

        var errors = failures
            .GroupBy(failure => failure.PropertyName, StringComparer.Ordinal)
            .ToDictionary(
                group => group.Key,
                group => group.Select(failure => failure.ErrorMessage).ToArray(),
                StringComparer.Ordinal);

        return Error.Validation(errors);
    }
}