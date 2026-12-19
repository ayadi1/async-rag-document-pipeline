namespace VaultRAG.Worker;

public sealed class IngestionWorker(ILogger<IngestionWorker> logger) : BackgroundService
{
    private static readonly Action<ILogger, DateTimeOffset, Exception?> LogWorkerRunning = LoggerMessage.Define<DateTimeOffset>(LogLevel.Information, new EventId(0, nameof(LogWorkerRunning)), "Worker running at: {Time}");

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            if (logger.IsEnabled(LogLevel.Information))
            {
                LogWorkerRunning(logger, DateTimeOffset.Now, null);
            }
            await Task.Delay(1000, stoppingToken);
        }
    }
}