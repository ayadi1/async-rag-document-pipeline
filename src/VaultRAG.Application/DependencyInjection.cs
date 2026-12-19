using FluentValidation;

using Microsoft.Extensions.DependencyInjection;

using VaultRAG.Application.Common.Messaging;

namespace VaultRAG.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        ArgumentNullException.ThrowIfNull(services);

        services.AddSingleton<IDispatcher, Dispatcher>();
        services.AddValidatorsFromAssemblyContaining<Dispatcher>();

        return services;
    }
}