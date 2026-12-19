using VaultRAG.Application;
using VaultRAG.Infrastructure;
using VaultRAG.Worker;

var builder = Host.CreateApplicationBuilder(args);

builder.Services.AddApplication();
builder.Services.AddInfrastructure();
builder.Services.AddHostedService<IngestionWorker>();

var host = builder.Build();
host.Run();